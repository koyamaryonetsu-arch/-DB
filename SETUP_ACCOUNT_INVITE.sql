-- 客先のアカウントを菱熱が作る（2026-12-03 小山さん）。何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・劇場のアドレス（客先アカウントに劇場が入っているもの）は、自分で「新規登録」できない。菱熱がアプリで作る（共通のパスワード）
--  ・本社の人など（劇場なし）は、今まで通り自分で新規登録もできる
--  ・ログインの案内メールの予定（account_mail_queue）。GAS が5分ごとに送る（パスワードは書かない）

-- 菱熱が作る直前に、アプリ（/api/customer-account）がここにアドレスを入れて通す（10分だけ有効）
create table if not exists public.account_create_allow (
  email      text primary key,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
alter table public.account_create_allow enable row level security;   -- 決まりを作らない＝サービスのキーだけ

create or replace function public.enforce_theater_accounts_by_ryonetsu()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is null then return new; end if;
  if exists (select 1 from public.customer_accounts a where lower(a.email) = lower(new.email) and coalesce(trim(a.theater), '') <> '')
     and not exists (select 1 from public.account_create_allow w where lower(w.email) = lower(new.email) and w.created_at > now() - interval '10 minutes') then
    raise exception 'Theater accounts are created by Ryonetsu only: %', new.email;
  end if;
  return new;
end;
$$;
drop trigger if exists enforce_theater_accounts_by_ryonetsu on auth.users;
create trigger enforce_theater_accounts_by_ryonetsu before insert on auth.users
  for each row execute function public.enforce_theater_accounts_by_ryonetsu();

-- ログインの案内メールの予定（菱熱が「✉ 案内を送る」を押すと入る。GAS の sendCaseMails が送る）
create table if not exists public.account_mail_queue (
  id         uuid primary key default gen_random_uuid(),
  email      text not null,
  theater    text not null default '',
  company    text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now(),
  sent_at    timestamptz,
  note       text not null default ''
);
alter table public.account_mail_queue enable row level security;
drop policy if exists "account_mail_queue_ryo" on public.account_mail_queue;
create policy "account_mail_queue_ryo" on public.account_mail_queue for all to authenticated
  using (public.is_privileged()) with check (public.is_privileged());

-- 確かめ（1行）
select
  (select count(*) from pg_trigger where tgname = 'enforce_theater_accounts_by_ryonetsu') as "劇場は菱熱が作るしくみ（1 ならOK）",
  (select count(*) from information_schema.tables where table_schema = 'public' and table_name in ('account_create_allow', 'account_mail_queue')) as "表（2 ならOK）";
