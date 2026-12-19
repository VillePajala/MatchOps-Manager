-- Tournament knowledge base.
-- Editorial source of truth: data/tournaments/*.json in git (reviewed via PRs).
-- scripts/sync-to-supabase.ts upserts them here and records every field change
-- in tournament_changes, so history accumulates across seasons.

create table if not exists public.tournaments (
  id text primary key,
  name text not null,
  organizer_name text,
  city text,
  region text,
  surface text,
  doc jsonb not null,              -- (full tournament document) incl. editions (what the site reads)
  first_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tournament_editions (
  tournament_id text not null references public.tournaments(id) on delete cascade,
  year int not null,
  start_date date,
  end_date date,
  registration_opens date,
  registration_deadline date,
  status text not null default 'unknown',
  confidence text not null default 'low',
  fee_min_eur numeric,
  fee_max_eur numeric,
  categories jsonb not null default '[]',
  doc jsonb not null,
  first_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (tournament_id, year)
);
create index if not exists tournament_editions_start_idx on public.tournament_editions (start_date);
create index if not exists tournament_editions_deadline_idx on public.tournament_editions (registration_deadline);

create table if not exists public.tournament_sources (
  tournament_id text not null,
  year int not null,
  url text not null,
  accessed date not null,
  supports text[] not null default '{}',
  primary key (tournament_id, year, url),
  foreign key (tournament_id, year) references public.tournament_editions(tournament_id, year) on delete cascade
);

-- Append-only history: one row per changed field per sync.
create table if not exists public.tournament_changes (
  id bigint generated always as identity primary key,
  tournament_id text not null,
  year int,
  field text not null,
  old_value jsonb,
  new_value jsonb,
  git_commit text,
  changed_at timestamptz not null default now()
);
create index if not exists tournament_changes_tournament_idx on public.tournament_changes (tournament_id, changed_at desc);

-- Public read, writes only with the service role (sync script).
alter table public.tournaments enable row level security;
alter table public.tournament_editions enable row level security;
alter table public.tournament_sources enable row level security;
alter table public.tournament_changes enable row level security;

create policy "public read tournaments" on public.tournaments for select using (true);
create policy "public read editions" on public.tournament_editions for select using (true);
create policy "public read sources" on public.tournament_sources for select using (true);
create policy "public read changes" on public.tournament_changes for select using (true);
