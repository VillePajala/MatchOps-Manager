"use client";
import { useState } from "react";
import { useSavedActions } from "@/components/saved/hooks";
import type { Team } from "@/lib/saved";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Eyebrow } from "@/components/ui/Text";
import { TeamForm } from "./TeamForm";

/** The JoJo's teams: pick the active one (the front page opens filtered for it), add or edit. */
export function Teams({ teams, activeId }: { teams: Team[]; activeId: string | null }) {
  const { saveSettings } = useSavedActions();
  const [editing, setEditing] = useState<Team | "new" | null>(null);
  const active = teams.find((t) => t.id === activeId);
  return (
    <section className="space-y-3">
      <Eyebrow as="h2">Joukkueet</Eyebrow>
      {teams.length === 0 ? (
        <p className="text-small text-line">Lisää joukkue, niin etusivu näyttää valmiiksi sen ikäluokan turnaukset kotikaupungin lähellä.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {teams.map((t) => (
            <Chip key={t.id} tone="dark" active={t.id === activeId} onClick={() => saveSettings({ active_team_id: t.id === activeId ? null : t.id })}>
              {t.name}
            </Chip>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Button variant="accent" onClick={() => setEditing("new")}>+ Lisää joukkue</Button>
        {active && <Button onClick={() => setEditing(active)}>Muokkaa: {active.name}</Button>}
      </div>
      {editing && <TeamForm team={editing === "new" ? null : editing} isOnly={teams.length === 0} close={() => setEditing(null)} />}
    </section>
  );
}
