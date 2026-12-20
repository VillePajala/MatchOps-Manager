"use client";
import { useState } from "react";
import { useSavedActions } from "@/components/saved/hooks";
import { PLACE_NAMES } from "@/lib/geo";
import { loadHome } from "@/lib/homeTown";
import type { Team } from "@/lib/saved";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { FormField, Select, TextInput } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 15 }, (_, i) => THIS_YEAR - 5 - i);

/** Add or edit a team in a sheet. A new team's home town starts from the one the list already remembers. */
export function TeamForm({ team, isOnly, close }: { team: Team | null; isOnly: boolean; close: () => void }) {
  const { saveTeam, deleteTeam, saveSettings } = useSavedActions();
  const [name, setName] = useState(team?.name ?? "");
  const [year, setYear] = useState<number | null>(team?.birth_year ?? null);
  const [gender, setGender] = useState<"P" | "T" | null>(team?.gender ?? null);
  const [home, setHome] = useState(team ? (team.home_town ?? "") : (loadHome() ?? ""));
  const [level, setLevel] = useState(team?.level ?? "");
  const homeOk = !home || PLACE_NAMES.includes(home);

  const save = async () => {
    const t = await saveTeam({ id: team?.id, name: name.trim(), birth_year: year, gender, home_town: home || null, level: level.trim() || null });
    if (!team || isOnly) await saveSettings({ active_team_id: t.id });
    close();
  };
  const remove = async () => {
    if (team && window.confirm(`Poistetaanko joukkue ${team.name}? Sen tallennetut turnaukset jäävät listalle.`)) {
      await deleteTeam(team.id);
      close();
    }
  };

  return (
    <Sheet label="Joukkue" title={team ? "Muokkaa joukkuetta" : "Uusi joukkue"} onClose={close}>
      <FormField label="Nimi">
        <TextInput aria-label="Nimi" value={name} onChange={(e) => setName(e.target.value)} placeholder="Esim. P2015 Musta" />
      </FormField>
      <FormField label="Syntymävuosi">
        <Select aria-label="Syntymävuosi" value={year ?? ""} onChange={(e) => setYear(Number(e.target.value) || null)}>
          <option value="">Ei valittu</option>
          {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
      </FormField>
      <FormField label="Joukkue">
        <div className="flex gap-2">
          {(["P", "T"] as const).map((g) => (
            <Chip key={g} active={gender === g} onClick={() => setGender(gender === g ? null : g)}>{g === "P" ? "Pojat" : "Tytöt"}</Chip>
          ))}
        </div>
      </FormField>
      <FormField label="Kotikaupunki">
        <TextInput aria-label="Kotikaupunki" list="team-places" value={home} onChange={(e) => setHome(e.target.value)} placeholder="Esim. Jyväskylä" autoComplete="off" />
        <datalist id="team-places">{PLACE_NAMES.map((n) => <option key={n} value={n} />)}</datalist>
        {!homeOk && <p className="mt-1 text-caption text-flag">Valitse paikkakunta listasta.</p>}
      </FormField>
      <FormField label="Taso (vapaaehtoinen)">
        <TextInput aria-label="Taso" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="Esim. haaste, harraste" />
      </FormField>
      <div className="flex gap-2 pt-2">
        {team ? <Button size="lg" className="flex-1" onClick={remove}>Poista</Button> : <Button size="lg" className="flex-1" onClick={close}>Peruuta</Button>}
        <Button size="lg" variant="dark" className="flex-1" disabled={!name.trim() || !homeOk} onClick={save}>Tallenna</Button>
      </div>
    </Sheet>
  );
}
