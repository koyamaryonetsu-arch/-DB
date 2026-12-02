-- 人ごとの画面の設定（2026-12-02）: 上のメニュー・☰ その他・会社ボタンの並び、編集パネルの大項目の開き方。何度実行しても同じ結果になります。
--  ・自分の行（ログインしているメールアドレス）だけ読める・直せる。案件は変わらず、通知も出ません

create table if not exists public.user_prefs (
  email      text primary key,                   -- 小文字
  prefs      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_prefs enable row level security;
drop policy if exists "user_prefs_own" on public.user_prefs;
create policy "user_prefs_own" on public.user_prefs for all to authenticated
  using (lower(email) = lower(coalesce(auth.email(), '')))
  with check (lower(email) = lower(coalesce(auth.email(), '')));

-- 確かめ（1行）
select (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'user_prefs') as "人ごとの設定の表（1 ならOK）",
       (select count(*) from pg_policies where tablename = 'user_prefs') as "自分の行だけのしくみ（1 ならOK）";
