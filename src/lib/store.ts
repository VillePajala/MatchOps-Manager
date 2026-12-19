"use client";
import { useSyncExternalStore } from "react";
import type { Snapshot } from "./snapshot";

/**
 * Local-first user data (like matchOps local mode): kept on the device,
 * no account needed. Can later sync to Supabase for signed-in users.
 */
export type FollowStatus = "interested" | "registered";

export type Follow = {
  status: FollowStatus;
  note: string;
  addedAt: string;
  seen: Snapshot;
};

export type Team = {
  name: string;
  birthYear?: number;
  gender?: "P" | "T";
  region?: string;
  useAsFilter: boolean;
};

export type UserData = {
  version: 1;
  team: Team;
  follows: Record<string, Follow>;
};

const KEY = "turnauskalenteri:v1";
const EMPTY: UserData = { version: 1, team: { name: "", useAsFilter: true }, follows: {} };

let cachedRaw: string | null = null;
let cached: UserData = EMPTY;
const listeners = new Set<() => void>();

function read(): UserData {
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as UserData) : EMPTY;
    cached = parsed?.version === 1 ? { ...EMPTY, ...parsed, team: { ...EMPTY.team, ...parsed.team } } : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function update(fn: (d: UserData) => UserData) {
  const next = fn(read());
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function useUserData(): UserData {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** True after hydration; avoids flashing server-empty state as "nothing followed". */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function follow(id: string, seen: Snapshot, status: FollowStatus = "interested") {
  update((d) => ({
    ...d,
    follows: { ...d.follows, [id]: { status, note: d.follows[id]?.note ?? "", addedAt: d.follows[id]?.addedAt ?? new Date().toISOString(), seen } },
  }));
}

export function unfollow(id: string) {
  update((d) => {
    const { [id]: _removed, ...rest } = d.follows;
    void _removed;
    return { ...d, follows: rest };
  });
}

export function patchFollow(id: string, patch: Partial<Follow>) {
  update((d) => (d.follows[id] ? { ...d, follows: { ...d.follows, [id]: { ...d.follows[id], ...patch } } } : d));
}

export function setTeam(team: Team) {
  update((d) => ({ ...d, team }));
}
