"use client";
import { useEffect, useState } from "react";
import { useSavedActions } from "@/components/saved/hooks";
import { fromShareHash, parseBackup, toBackupFile, toShareHash } from "@/lib/backup";
import type { ExportData } from "@/lib/dataStore";

export type Pending = { data: ExportData; from: "file" | "link" };

/** Backup file, restore, share link, and an import waiting for the JoJo's OK (from a file or `#lista=`). */
export function useBackup(today: string) {
  const { exportAll, importAll, saveSettings } = useSavedActions();
  const [pending, setPending] = useState<Pending | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // A share link opens /oma with the list in the hash; ask before importing it.
  useEffect(() => {
    const data = fromShareHash(window.location.hash);
    if (data) setPending({ data, from: "link" }); // eslint-disable-line react-hooks/set-state-in-effect
    else if (window.location.hash.startsWith("#lista=")) setMessage("Linkin lista on vioittunut tai liian uusi.");
  }, []);

  const clearHash = () => window.history.replaceState(null, "", window.location.pathname + window.location.search);

  return {
    pending,
    message,
    download: async () => {
      const blob = new Blob([toBackupFile(await exportAll())], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `oma-lista-${today}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      await saveSettings({ backup_reminded_at: today });
      setMessage("Varmuuskopio ladattu. Säilytä tiedosto esimerkiksi sähköpostissa tai pilvessä.");
    },
    readFile: async (file: File) => {
      const data = parseBackup(await file.text());
      if (data) setPending({ data, from: "file" });
      else setMessage("Tiedosto ei ole tämän sivun varmuuskopio.");
    },
    share: async () => {
      const url = `${window.location.origin}/oma?beta=1${toShareHash(await exportAll())}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Oma turnauslista", url });
          return;
        } catch {
          // cancelled, or the browser refused: fall back to copying
        }
      }
      await navigator.clipboard.writeText(url);
      setMessage("Linkki kopioitu. Avaa se toisella laitteella tai lähetä valmentajalle.");
    },
    confirmImport: async () => {
      if (!pending) return;
      await importAll(pending.data);
      setMessage(`Tuotu: ${pending.data.teams.length} joukkuetta, ${pending.data.saved.length} turnausta.`);
      setPending(null);
      clearHash();
    },
    cancelImport: () => {
      setPending(null);
      clearHash();
    },
    remindLater: () => saveSettings({ backup_reminded_at: today }),
  };
}
