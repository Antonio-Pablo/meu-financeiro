-- ============================================================
-- Meu Financeiro — esquema do banco de dados (Supabase / Postgres)
-- Cole tudo isto no Supabase → SQL Editor → New query → Run.
-- Pode rodar mais de uma vez sem problema (usa IF NOT EXISTS / OR REPLACE).
-- ============================================================

-- ---------- Tabela de transações (receitas e despesas) ----------
create table if not exists public.transactions (
  id           text primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  type         text not null check (type in ('income', 'expense')),
  amount       double precision not null,
  category     text not null,
  description  text not null default '',
  date         text not null,            -- formato YYYY-MM-DD
  created_at   bigint not null           -- epoch em milissegundos
);

create index if not exists transactions_user_idx on public.transactions (user_id);
create index if not exists transactions_date_idx on public.transactions (user_id, date desc);

-- ---------- Tabela de metas / conquistas ----------
create table if not exists public.goals (
  id                    text primary key,
  user_id               uuid not null references auth.users (id) on delete cascade,
  title                 text not null,
  target_amount         double precision not null,
  saved_amount          double precision not null default 0,
  monthly_contribution  double precision not null default 0,
  deadline              text,            -- YYYY-MM-DD ou null
  icon                  text not null default 'flag',
  created_at            bigint not null,
  completed_at          bigint
);

create index if not exists goals_user_idx on public.goals (user_id);

-- ============================================================
-- Row Level Security: cada usuário só enxerga e altera os PRÓPRIOS dados.
-- ============================================================
alter table public.transactions enable row level security;
alter table public.goals enable row level security;

-- Transações
drop policy if exists "own transactions" on public.transactions;
create policy "own transactions" on public.transactions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Metas
drop policy if exists "own goals" on public.goals;
create policy "own goals" on public.goals
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
