"use client";
import { use } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ExportData } from "@/lib/dataStore";
import type { SavedInput, Settings, TeamInput } from "@/lib/saved";
import { SavedContext } from "./SavedProvider";

// The user id goes in every key ("local" before login), so step E's login can't show another user's cache.
const USER = "local";
const KEY = { teams: [USER, "teams"], saved: [USER, "saved"], settings: [USER, "settings"] } as const;

/** True when the beta list is on in this browser (always false on the server and first render). */
export function useBeta(): boolean {
  return use(SavedContext)?.beta ?? false;
}

function useStore() {
  return use(SavedContext)?.store ?? null;
}

export function useTeams() {
  const store = useStore();
  return useQuery({ queryKey: KEY.teams, queryFn: () => store!.getTeams(), enabled: !!store });
}
export function useSaved() {
  const store = useStore();
  return useQuery({ queryKey: KEY.saved, queryFn: () => store!.getSaved(), enabled: !!store });
}
export function useSettings() {
  const store = useStore();
  return useQuery({ queryKey: KEY.settings, queryFn: () => store!.getSettings(), enabled: !!store });
}

/** All writes; each refreshes the queries it changed. */
export function useSavedActions() {
  const store = useStore();
  const qc = useQueryClient();
  const refresh = (...keys: (keyof typeof KEY)[]) => () => Promise.all(keys.map((k) => qc.invalidateQueries({ queryKey: KEY[k] })));
  const saveTeam = useMutation({ mutationFn: (t: TeamInput) => store!.saveTeam(t), onSuccess: refresh("teams") });
  const deleteTeam = useMutation({ mutationFn: (id: string) => store!.deleteTeam(id), onSuccess: refresh("teams", "saved", "settings") });
  const saveSaved = useMutation({ mutationFn: (s: SavedInput) => store!.saveSaved(s), onSuccess: refresh("saved") });
  const deleteSaved = useMutation({ mutationFn: (id: string) => store!.deleteSaved(id), onSuccess: refresh("saved") });
  const saveSettings = useMutation({ mutationFn: (s: Partial<Settings>) => store!.saveSettings(s), onSuccess: refresh("settings") });
  const importAll = useMutation({ mutationFn: (d: ExportData) => store!.importAll(d), onSuccess: refresh("teams", "saved", "settings") });
  return {
    saveTeam: saveTeam.mutateAsync,
    deleteTeam: deleteTeam.mutateAsync,
    saveSaved: saveSaved.mutateAsync,
    deleteSaved: deleteSaved.mutateAsync,
    saveSettings: saveSettings.mutateAsync,
    importAll: importAll.mutateAsync,
    exportAll: () => store!.exportAll(),
  };
}
