-- Final Caserta - schema Supabase
-- GIÀ APPLICATO al progetto "bluemoon-server" (migrazione "finalcaserta_schema"): NON serve rieseguirlo.
-- Riportato qui come riferimento.

create table public.finalcaserta_players (
  id text primary key,              -- 'alessandro', 'andrii', ...
  display_name text not null,
  pin_hash text,                    -- bcrypt (pgcrypto), impostato al primo accesso
  failed_attempts int not null default 0,
  locked_until timestamptz,         -- blocco 10 minuti dopo 5 PIN errati
  accepted_gay boolean,
  save_data jsonb,                  -- salvataggio della partita
  save_updated_at timestamptz,
  run_started_at timestamptz,       -- inizio partita (controllo durata minima)
  boss_defeated_at timestamptz,     -- vittoria su Dissestus Omega
  redeemed_chest int unique,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

-- tabella esistente "finalcaserta": un record per ciascuno degli 11 forzieri
alter table public.finalcaserta add column chest_no int primary key check (chest_no between 1 and 11);
alter table public.finalcaserta add column steam_key text;
alter table public.finalcaserta add column game_title text;
alter table public.finalcaserta add column claimed_by text unique references public.finalcaserta_players(id);
alter table public.finalcaserta add column claimed_at timestamptz;

alter table public.finalcaserta_players enable row level security;
alter table public.finalcaserta enable row level security;
revoke all on public.finalcaserta, public.finalcaserta_players from anon, authenticated;

-- Funzioni (SECURITY DEFINER, eseguibili da anon, tutte protette da PIN tranne le prime due):
--   fc_roster()                      elenco identità (senza dati sensibili)
--   fc_chests()                      stato forzieri (MAI i codici)
--   fc_login(id, pin)                primo accesso = imposta il PIN; restituisce salvataggio e stato
--   fc_save(id, pin, data)           salva (rifiutato dopo il riscatto)
--   fc_reset(id, pin)                cancella il salvataggio (rifiutato dopo il riscatto)
--   fc_start_run(id, pin)            segna l'inizio della partita
--   fc_boss_defeated(id, pin)        segna la vittoria (almeno 8 minuti dopo l'inizio)
--   fc_claim(id, pin, chest)         riscatto atomico e idempotente
--   fc_my_reward(id, pin)            rivede il proprio premio
-- Per vederne il codice: select pg_get_functiondef('public.fc_claim(text,text,int)'::regprocedure);
