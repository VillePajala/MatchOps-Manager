"use client";
import { useEffect, useRef } from "react";
import { useBeta, useSaved, useSavedActions, useSettings, useTeams } from "@/components/saved/hooks";
import type { CardMark } from "@/components/tournament/TournamentCard";
import type { ClientRow } from "@/lib/clientRow";
import { filtersToParams, type Filters } from "@/lib/filters";
import { SAVED_STATUSES, isChanged, teamFilters, type Team } from "@/lib/saved";

export type TeamChip = { id: string; name: string; active: boolean };

const matches = (f: Filters, t: Team) => {
  const tf = teamFilters(t);
  return f.birthYear === tf.birthYear && f.gender === tf.gender && (!tf.home || f.home === tf.home);
};

/**
 * Beta: the JoJo's teams on the list page. The page opens filtered for the active team unless the link
 * already has filters (a shared or bookmarked view wins); team chips switch teams; saved tournaments get marks.
 */
export function useTeamView(filters: Filters, set: (p: Partial<Filters>) => void, latestChanges: Record<string, string>) {
  const beta = useBeta();
  const teamsData = useTeams().data;
  const teams = teamsData ?? [];
  const settings = useSettings().data;
  const saved = useSaved().data ?? [];
  const { saveSettings } = useSavedActions();
  const applied = useRef(false);
  const linkHadFilters = useRef(filtersToParams(filters).toString() !== "");

  useEffect(() => {
    if (!beta || !settings || !teamsData || applied.current) return;
    applied.current = true;
    const team = teamsData.find((t) => t.id === settings.active_team_id);
    if (team && !linkHadFilters.current) set(teamFilters(team));
  }, [beta, settings, teamsData, set]);

  if (!beta || !settings) return { chips: [] as TeamChip[], pick: () => {}, markOf: undefined };

  const chips = teams.map((t) => ({ id: t.id, name: t.name, active: t.id === settings.active_team_id && matches(filters, t) }));
  const pick = (id: string) => {
    const team = teams.find((t) => t.id === id)!;
    if (chips.find((c) => c.id === id)?.active) {
      set({ birthYear: undefined, gender: undefined });
      saveSettings({ active_team_id: null });
    } else {
      set(teamFilters(team));
      saveSettings({ active_team_id: id });
    }
  };
  const byTournament = new Map(saved.map((s) => [s.tournament_id, s]));
  const markOf = (r: ClientRow): CardMark | null => {
    const s = byTournament.get(r.id);
    return s ? { status: SAVED_STATUSES[s.status], changed: isChanged(s, latestChanges, settings.last_seen_at) } : null;
  };
  return { chips, pick, markOf: saved.length ? markOf : undefined };
}
