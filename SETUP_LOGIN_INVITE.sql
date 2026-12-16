-- 客先のログイン: 本社の人は招待メールで自分のパスワードを決める・劇場の共通パスワードを会社ごとに見られる（2026-12-16 小山さん）
-- 何度実行しても同じ結果になります。案件は変わらず、通知も出ません。
--  ・company_common_password: 会社ごとの「劇場の共通パスワード」（菱熱の画面で見る・変える。客先は読めない）
--  ・account_mail_queue.kind: 案内メールの種類（guide＝今までの案内 / invite＝本社の招待 / setpw＝パスワードを決めるメールを出し直した）

create table if not exists public.company_common_password (
  company    text primary key,
  password   text not null default '',
  updated_by text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.company_common_password enable row level security;
drop policy if exists "company_common_password_ryo" on public.company_common_password;
create policy "company_common_password_ryo" on public.company_common_password for all to authenticated
  using (public.is_privileged()) with check (public.is_privileged());

alter table public.account_mail_queue add column if not exists kind text not null default 'guide';

-- 確かめ（結果の表）
select '劇場の共通パスワードの表' as "項目", (select count(*)::text || ' / 1' from information_schema.tables where table_schema = 'public' and table_name = 'company_common_password') as "結果"
union all select '客先が読めない決まり', (select count(*)::text || ' / 1' from pg_policies where schemaname = 'public' and tablename = 'company_common_password')
union all select '案内メールの種類の列', (select count(*)::text || ' / 1' from information_schema.columns where table_schema = 'public' and table_name = 'account_mail_queue' and column_name = 'kind');
