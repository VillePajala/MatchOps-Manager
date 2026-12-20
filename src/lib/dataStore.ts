import { z } from "zod";
import {
  DEFAULT_SETTINGS, SavedSchema, SettingsSchema, TeamSchema,
  type SavedInput, type SavedTournament, type Settings, type Team, type TeamInput,
} from "./saved";

/**
 * Where the JoJo's list is kept. The UI only talks to this interface: LocalDataStore now (browser),
 * SupabaseDataStore with login later (docs/VISION.md step E), without UI changes.
 */
export interface DataStore {
  getTeams(): Promise<Team[]>;
  saveTeam(input: TeamInput): Promise<Team>;
  /** Also detaches the team's saved tournaments and clears it as the active team. */
  deleteTeam(id: string): Promise<void>;
  getSaved(): Promise<SavedTournament[]>;
  /** Creates, or updates the record for the same tournament and team. */
  saveSaved(input: SavedInput): Promise<SavedTournament>;
  deleteSaved(id: string): Promise<void>;
  getSettings(): Promise<Settings>;
  saveSettings(patch: Partial<Settings>): Promise<Settings>;
  exportAll(): Promise<ExportData>;
  importAll(data: ExportData): Promise<void>;
}

export type ExportData = { version: number; teams: Team[]; saved: SavedTournament[]; settings: Settings };

/** Async key-value storage (as matchOps' StorageAdapter), so the backing store can change. */
export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export function localStorageAdapter(): StorageAdapter {
  return {
    getItem: async (k) => localStorage.getItem(k),
    setItem: async (k, v) => localStorage.setItem(k, v),
    removeItem: async (k) => localStorage.removeItem(k),
  };
}

/** In-memory storage (tests, and fallback when the browser blocks storage). */
export function memoryStorage(initial: Record<string, string> = {}): StorageAdapter {
  const m = new Map(Object.entries(initial));
  return {
    getItem: async (k) => m.get(k) ?? null,
    setItem: async (k, v) => void m.set(k, v),
    removeItem: async (k) => void m.delete(k),
  };
}

export const DATA_VERSION = 1;
const P = "turnauskalenteri:v1:";
export const KEYS = { teams: `${P}teams`, saved: `${P}saved`, settings: `${P}settings`, version: `${P}version` };

type Deps = { storage: StorageAdapter; now?: () => string; uuid?: () => string };

/** The list in browser storage: one map (id → record) per type, so a write changes only its own record. */
export class LocalDataStore implements DataStore {
  private storage: StorageAdapter;
  private now: () => string;
  private uuid: () => string;
  private ready: Promise<void> | null = null;

  constructor({ storage, now = () => new Date().toISOString(), uuid = () => crypto.randomUUID() }: Deps) {
    this.storage = storage;
    this.now = now;
    this.uuid = uuid;
  }

  /** Migrations run once per load, are safe to re-run and never delete the source. v1 is the first version. */
  private migrate(): Promise<void> {
    this.ready ??= (async () => {
      const v = Number(await this.storage.getItem(KEYS.version)) || 0;
      if (v < DATA_VERSION) await this.storage.setItem(KEYS.version, String(DATA_VERSION));
    })();
    return this.ready;
  }

  /** Raw map: records that fail validation are kept as they are (never lost), only hidden from the UI. */
  private async readMap(key: string): Promise<Record<string, unknown>> {
    await this.migrate();
    try {
      const v = JSON.parse((await this.storage.getItem(key)) ?? "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  }
  private async list<T>(key: string, schema: z.ZodType<T>): Promise<T[]> {
    return Object.values(await this.readMap(key)).flatMap((r) => {
      const p = schema.safeParse(r);
      return p.success ? [p.data] : [];
    });
  }
  private async put(key: string, id: string, record: unknown | undefined) {
    const map = await this.readMap(key);
    if (record === undefined) delete map[id];
    else map[id] = record;
    await this.storage.setItem(key, JSON.stringify(map));
  }

  async getTeams() {
    return (await this.list(KEYS.teams, TeamSchema)).sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  async saveTeam({ id, ...fields }: TeamInput) {
    const old = id ? (await this.getTeams()).find((t) => t.id === id) : undefined;
    const now = this.now();
    const team = TeamSchema.parse({ ...old, ...fields, id: old?.id ?? this.uuid(), created_at: old?.created_at ?? now, updated_at: now });
    await this.put(KEYS.teams, team.id, team);
    return team;
  }
  async deleteTeam(id: string) {
    await this.put(KEYS.teams, id, undefined);
    for (const s of (await this.getSaved()).filter((s) => s.team_id === id)) {
      await this.put(KEYS.saved, s.id, { ...s, team_id: null, updated_at: this.now() });
    }
    if ((await this.getSettings()).active_team_id === id) await this.saveSettings({ active_team_id: null });
  }

  async getSaved() {
    return (await this.list(KEYS.saved, SavedSchema)).sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  async saveSaved(input: SavedInput) {
    const old = (await this.getSaved()).find((s) => s.tournament_id === input.tournament_id && s.team_id === input.team_id);
    const now = this.now();
    const rec = SavedSchema.parse({
      status: "interested", note: "", ...old, ...input,
      id: old?.id ?? this.uuid(), created_at: old?.created_at ?? now, updated_at: now,
    });
    await this.put(KEYS.saved, rec.id, rec);
    return rec;
  }
  async deleteSaved(id: string) {
    await this.put(KEYS.saved, id, undefined);
  }

  async getSettings() {
    await this.migrate();
    try {
      const p = SettingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...JSON.parse((await this.storage.getItem(KEYS.settings)) ?? "{}") });
      return p.success ? p.data : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
  async saveSettings(patch: Partial<Settings>) {
    const s = SettingsSchema.parse({ ...(await this.getSettings()), ...patch });
    await this.storage.setItem(KEYS.settings, JSON.stringify(s));
    return s;
  }

  async exportAll(): Promise<ExportData> {
    return { version: DATA_VERSION, teams: await this.getTeams(), saved: await this.getSaved(), settings: await this.getSettings() };
  }
  /** Adds and updates records from an export; records not in it are kept. Newest `updated_at` wins. */
  async importAll(data: ExportData) {
    const merge = async <T extends { id: string; updated_at: string }>(key: string, current: T[], incoming: T[]) => {
      for (const r of incoming) {
        const old = current.find((c) => c.id === r.id);
        if (!old || old.updated_at < r.updated_at) await this.put(key, r.id, r);
      }
    };
    await merge(KEYS.teams, await this.getTeams(), data.teams.map((t) => TeamSchema.parse(t)));
    await merge(KEYS.saved, await this.getSaved(), data.saved.map((s) => SavedSchema.parse(s)));
  }
}
