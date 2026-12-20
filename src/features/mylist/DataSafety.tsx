"use client";
import { useEffect, useRef, useState } from "react";
import { needsHomeScreenHint } from "@/lib/backup";
import { Button } from "@/components/ui/Button";
import { Callout, Eyebrow } from "@/components/ui/Text";
import { Paper } from "@/components/ui/Ticket";
import type { useBackup } from "./useBackup";

type Backup = ReturnType<typeof useBackup>;

/** Top of /oma: an import waiting for OK, the last action's message, and the backup reminder. */
export function BackupNotices({ backup, remind }: { backup: Backup; remind: boolean }) {
  const { pending, message } = backup;
  return (
    <>
      {pending && (
        <Paper className="space-y-3 p-4">
          <p className="font-bold">{pending.from === "link" ? "Linkissä on turnauslista" : "Varmuuskopio luettu"}</p>
          <p className="text-small">
            Tuodaanko {pending.data.teams.length} joukkuetta ja {pending.data.saved.length} turnausta? Nykyiset tiedot säilyvät;
            saman turnauksen tiedoista jää uudempi.
          </p>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={backup.cancelImport}>Peruuta</Button>
            <Button variant="dark" className="flex-1" onClick={backup.confirmImport}>Tuo listalle</Button>
          </div>
        </Paper>
      )}
      {message && <p role="status" className="text-small text-accent">{message}</p>}
      {remind && !pending && (
        <Callout onClick={backup.download}>
          <span>Lista on vain tässä selaimessa. Lataa varmuuskopio talteen.</span>
        </Callout>
      )}
    </>
  );
}

/** Bottom of /oma: backup file, restore, share link, and how safe the browser keeps the list. */
export function DataSafety({ backup, hasData }: { backup: Backup; hasData: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [homeHint, setHomeHint] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    setHomeHint(needsHomeScreenHint(navigator.userAgent, standalone)); // eslint-disable-line react-hooks/set-state-in-effect
    // Ask the browser not to clear the list under storage pressure (granted silently in most browsers).
    if (!hasData || !navigator.storage?.persist) return;
    navigator.storage.persisted().then((p) => (p ? true : navigator.storage.persist())).then(setPersisted, () => setPersisted(false));
  }, [hasData]);

  return (
    <section className="space-y-3">
      <Eyebrow as="h2">Tietojen turvaus</Eyebrow>
      <p className="text-small text-line">
        Lista on tallessa vain tässä selaimessa. Varmuuskopiolla tai linkillä sen saa toiselle laitteelle tai valmentajalle.
        {persisted === true && " Selain on luvannut säilyttää tiedot."}
      </p>
      {homeHint && (
        <p className="text-small text-line">
          iPhonessa Safari voi poistaa tiedot, jos sivua ei avata viikkoon. Lisää sivu kotivalikkoon: Jaa → Lisää Koti-valikkoon.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={!hasData} onClick={backup.download}>Lataa varmuuskopio</Button>
        <Button onClick={() => fileRef.current?.click()}>Palauta varmuuskopio</Button>
        <Button disabled={!hasData} onClick={backup.share}>Jaa lista linkkinä</Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        aria-label="Varmuuskopiotiedosto"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) backup.readFile(f);
          e.target.value = "";
        }}
      />
    </section>
  );
}
