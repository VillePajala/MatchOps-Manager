"use client";
import { useBeta, useSaved, useSavedActions, useSettings, useTeams } from "@/components/saved/hooks";
import { SAVED_STATUSES, type SavedStatus } from "@/lib/saved";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { FormField, TextArea } from "@/components/ui/Field";
import { SectionTitle } from "@/components/ui/Text";

/** Beta: save the tournament to the JoJo's list (for the active team), with status and a note. */
export function SaveControls({ tournamentId }: { tournamentId: string }) {
  const beta = useBeta();
  const saved = useSaved().data;
  const settings = useSettings().data;
  const teams = useTeams().data;
  const { saveSaved, deleteSaved } = useSavedActions();
  if (!beta || !saved || !settings || !teams) return null;

  const teamId = settings.active_team_id;
  const team = teams.find((t) => t.id === teamId);
  const item = saved.find((s) => s.tournament_id === tournamentId && s.team_id === teamId);
  const others = saved.filter((s) => s.tournament_id === tournamentId && s !== item).length;
  const base = { tournament_id: tournamentId, team_id: teamId };

  return (
    <section className="pt-5" aria-label="Oma lista">
      <SectionTitle>Oma lista{team ? `: ${team.name}` : ""}</SectionTitle>
      {!item ? (
        <div className="mt-3">
          <Button variant="dark" className="w-full" onClick={() => saveSaved(base)}>☆ Tallenna omalle listalle</Button>
          {others > 0 && <p className="mt-1 text-caption text-muted">Tallennettu myös toiselle joukkueelle.</p>}
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <FormField label="Tilanne">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SAVED_STATUSES) as SavedStatus[]).map((st) => (
                <Chip key={st} active={item.status === st} onClick={() => saveSaved({ ...base, status: st })}>{SAVED_STATUSES[st]}</Chip>
              ))}
            </div>
          </FormField>
          <FormField label="Muistiinpano">
            <TextArea
              key={item.id}
              aria-label="Muistiinpano"
              defaultValue={item.note}
              placeholder="Esim. majoitus varattu, maksettu 12.1."
              onBlur={(e) => e.target.value !== item.note && saveSaved({ ...base, note: e.target.value })}
            />
          </FormField>
          <div className="flex gap-2">
            <Button className="flex-1" href="/oma">Oma lista →</Button>
            <Button className="flex-1" onClick={() => deleteSaved(item.id)}>Poista listalta</Button>
          </div>
        </div>
      )}
    </section>
  );
}
