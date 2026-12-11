-- Beazyn data (brief §10.1). Run in the Supabase SQL editor.
-- Row Level Security is on with no public policies: only the server (service role) can read or write.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null,              -- 'contact' | 'start-form' | 'brief-builder'
  name text not null,
  email text not null,
  company text,
  website text,
  phone text,
  service text,
  budget text,
  timeline text,
  message text,
  brief jsonb,                       -- structured brief from Signal (zod-validated)
  score int,                         -- lead score 0–100
  consent boolean not null default false,
  status text not null default 'new'
);
alter table public.leads enable row level security;

create table if not exists public.spark_results (
  id text primary key,               -- short public id used in the share URL
  created_at timestamptz not null default now(),
  input jsonb not null,
  result jsonb not null
);
alter table public.spark_results enable row level security;

create table if not exists public.ai_usage (
  day date primary key,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0,
  cost_usd numeric(10,4) not null default 0
);
alter table public.ai_usage enable row level security;

-- Anonymised AI conversation logs (contact details redacted, sessions hashed). Purge after 30 days.
create table if not exists public.ai_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  route text not null,
  session_hash text not null,
  question text,
  answer text,
  model text,
  cost_usd numeric(10,5),
  tools text[],
  refused boolean default false
);
alter table public.ai_logs enable row level security;
-- Schedule with pg_cron: delete from public.ai_logs where created_at < now() - interval '30 days';
