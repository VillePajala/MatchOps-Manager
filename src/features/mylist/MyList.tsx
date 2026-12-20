"use client";
import { useEffect, useState } from "react";
import { useBeta, useSaved, useSavedActions, useSettings, useTeams } from "@/components/saved/hooks";
import type { Change } from "@/lib/changes";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";
import { deadlineList } from "@/lib/saved";
import { Button } from "@/components/ui/Button";
import { BackLink, Eyebrow, PageTitle } from "@/components/ui/Text";
import { needsBackupReminder } from "@/lib/backup";
import { BackupNotices, DataSafety } from "./DataSafety";
import { SavedItem } from "./SavedItem";
import { useBackup } from "./useBackup";
import { Teams } from "./Teams";

type Props = { rows: ClientRow[]; changes: Change[]; today: string };

/** /oma (beta): the JoJo's teams and saved tournaments, in the order things need doing. */
export function MyList({ rows, changes, today }: Props) {
  const beta = useBeta();
  const saved = useSaved().data;
  const settings = useSettings().data;
  const teams = useTeams().data;
  const { saveSettings } = useSavedActions();
  const backup = useBackup(today);
  // "Muuttunut" compares with the previous visit; remember it, then mark this visit as seen.
  const [prevSeen, setPrevSeen] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!settings || prevSeen !== undefined) return;
    setPrevSeen(settings.last_seen_at); // eslint-disable-line react-hooks/set-state-in-effect
    if (settings.last_seen_at !== today) saveSettings({ last_seen_at: today });
  }, [settings, prevSeen, today, saveSettings]);

  if (!beta) {
    return (
      <article className="space-y-6">
        <BackLink />
        <PageTitle>Oma lista</PageTitle>
        <p className="text-line">Oma lista on testikäytössä eikä vielä näy kaikille.</p>
      </article>
    );
  }
  if (!saved || !settings || !teams || prevSeen === undefined) return null;
  const entries = deadlineList(saved, rows, today);

  return (
    <article className="space-y-8">
      <BackLink />
      <header>
        <PageTitle>Oma lista</PageTitle>
        <p className="mt-1 text-small text-line">
          Tallennetaan vain tähän selaimeen, ei puhelimen ja tietokoneen välillä. Testiversio.
        </p>
      </header>
      <BackupNotices backup={backup} remind={needsBackupReminder(saved, settings, today)} />
      <Teams teams={teams} activeId={settings.active_team_id} />
      <section className="space-y-3">
        <Eyebrow as="h2">Tallennetut turnaukset · {entries.length}</Eyebrow>
        {entries.length === 0 && (
          <p className="text-small text-line">Tallenna turnauksia niiden sivulta: ☆ Tallenna omalle listalle.</p>
        )}
        <ul className="space-y-3">
          {entries.map((e) => (
            <SavedItem key={e.item.id} entry={e} today={today} changes={changes} lastSeen={prevSeen} team={teams.find((t) => t.id === e.item.team_id)} />
          ))}
        </ul>
        {entries.some((e) => e.row) && (
          <Button onClick={() => downloadIcs(entries.flatMap((e) => (e.row ? [e.row] : [])), "oma-lista.ics")}>
            Lisää kaikki kalenteriin
          </Button>
        )}
      </section>
      <DataSafety backup={backup} hasData={saved.length + teams.length > 0} />
    </article>
  );
}
