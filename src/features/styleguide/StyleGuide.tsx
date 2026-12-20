"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { DetailGroup, DetailRow, FactTile } from "@/components/ui/Details";
import { FormField, SearchInput, Select, TextArea, TextInput } from "@/components/ui/Field";
import { PinIcon } from "@/components/ui/icons";
import { SheetPanel } from "@/components/ui/Sheet";
import { Stamp } from "@/components/ui/Stamp";
import { Tag } from "@/components/ui/Tag";
import { BackLink, Callout, Eyebrow, PageTitle, SectionTitle } from "@/components/ui/Text";
import { Paper, TicketLink, TicketStub } from "@/components/ui/Ticket";
import { Block, Tokens } from "./Tokens";

/** /tyyli: every token and building block in one place, to check the look and to pick from. */
export function StyleGuide() {
  const [on, setOn] = useState(true);
  const [q, setQ] = useState("pohu");
  return (
    <article className="space-y-10">
      <BackLink />
      <header>
        <PageTitle>Tyyliopas</PageTitle>
        <p className="mt-1 text-small text-line">Kaikki värit, tekstikoot ja rakennuspalikat. Muutokset tehdään näihin, ei yksittäisiin näkymiin.</p>
      </header>
      <Tokens />

      <Block title="Painikkeet">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="accent">Suodata</Button>
          <Button variant="dark-2">Lähde →</Button>
          <Button>Lisää kalenteriin</Button>
          <Button size="sm" variant="outline-accent">Poista haku</Button>
        </div>
        <div className="flex max-w-md"><Button size="lg" variant="accent" className="flex-1">Ilmoittaudu →</Button></div>
      </Block>

      <Block title="Haku ja valinnat">
        <div className="flex gap-2"><SearchInput label="Hae" placeholder="Hae turnausta" value={q} onChange={setQ} onClear={() => setQ("")} /><Button variant="accent">Suodata (2)</Button></div>
        <ChipRow>
          <Chip tone="dark" active={on} onClick={() => setOn(!on)}>Ilmo auki</Chip>
          <Chip tone="dark" active={!on} onClick={() => setOn(!on)}>Halli</Chip>
        </ChipRow>
        <Callout onClick={() => setOn(!on)}><span>+3 turnausta, jos raja on 100 km</span></Callout>
        <Callout href="/muutokset">
          <span className="min-w-0"><Eyebrow as="span" size="micro" className="block">Päivitetty 20.12.2026</Eyebrow><span className="block text-paper">Viikon aikana: 2 uutta turnausta</span></span>
        </Callout>
      </Block>

      <Block title="Leimat ja tunnisteet">
        <div className="flex flex-wrap items-center gap-2 rounded-control bg-paper p-3">
          <Stamp tone="open">Ilmo auki</Stamp><Stamp tone="closing">Sulkeutuu 3 pv</Stamp><Stamp tone="pending">Ilmo alkaa 1.2.</Stamp>
          <Stamp tone="closed">Ilmo suljettu</Stamp><Stamp tone="cancelled">Peruttu</Stamp><Stamp tone="full">Täynnä</Stamp><Stamp tone="open" large>Ilmo auki</Stamp>
          <Tag>P2015</Tag><Tag>T2014–2016</Tag><Tag tone="saved">★ Ilmoitettu</Tag><Tag tone="alert">Muuttunut</Tag>
        </div>
      </Block>

      <Block title="Lippu">
        <ul className="max-w-md">
          <li>
            <TicketLink href="/tyyli">
              <TicketStub day="14.–15." month="maalis" weekday="la–su" />
              <span className="min-w-0 flex-1 px-3.5 py-3">
                <span className="block truncate text-base font-bold leading-snug">Esimerkkiturnaus</span>
                <span className="mt-1 flex items-center gap-1 text-meta text-muted"><PinIcon /><span>Espoo · 12 km · Halli · 180 €</span></span>
                <span className="mt-2 flex items-center justify-between gap-2"><span className="flex gap-1"><Tag>P2015</Tag></span><Stamp tone="open">Ilmo auki</Stamp></span>
              </span>
            </TicketLink>
          </li>
        </ul>
      </Block>

      <Block title="Paperi: tiedot ja lomake">
        <Paper className="max-w-xl p-4">
          <div className="grid grid-cols-2 gap-2"><FactTile label="Hinta" value="180 €" /><FactTile label="Ikäluokat" value="P2015" /></div>
          <DetailGroup title="Pelit" show>
            <DetailRow label="Ottelut" value="5 + 5 min, 3 ottelua" />
            <DetailRow label="Joukkueita" value="24" />
          </DetailGroup>
          <div className="mt-5 space-y-4">
            <SectionTitle>Lomake</SectionTitle>
            <FormField label="Kotikaupunki"><TextInput aria-label="Kotikaupunki" placeholder="Esim. Jyväskylä" /></FormField>
            <FormField label="Maakunta"><Select aria-label="Maakunta" defaultValue=""><option value="">Koko Suomi</option><option>Uusimaa</option></Select></FormField>
            <FormField label="Muistiinpano"><TextArea aria-label="Muistiinpano" placeholder="Esim. majoitus varattu" /></FormField>
            <FormField label="Joukkue">
              <div className="flex gap-2"><Chip active={on} onClick={() => setOn(!on)}>Pojat</Chip><Chip active={!on} onClick={() => setOn(!on)}>Tytöt</Chip></div>
            </FormField>
          </div>
        </Paper>
      </Block>

      <Block title="Alapaneeli">
        <SheetPanel label="Esimerkki" title="Suodata">
          <p className="text-small text-muted">Puhelimella paneeli nousee alareunasta, isommalla näytöllä se on keskellä.</p>
          <div className="flex gap-2"><Button size="lg" className="flex-1">Tyhjennä</Button><Button size="lg" variant="dark" className="flex-1">Näytä 14</Button></div>
        </SheetPanel>
      </Block>
    </article>
  );
}
