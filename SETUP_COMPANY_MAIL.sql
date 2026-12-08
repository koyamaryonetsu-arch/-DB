-- 客先ごとのメール通知・決裁者（2026-12-08）。何度実行しても同じ結果になります。
--  ・notify_prefs.approver_company: どの会社の決裁者か（1つの会社に何人でも）。今の決裁者は TOHO シネマズの決裁者にする
--    決裁者かどうか（approver・approver_company）は菱熱だけが変えられる（客先は自分の通知の設定だけ直せる）
--  ・case_mail_extra: その案件の通知メールを、ほかに共有したい人（案件ごと。菱熱が通知の画面で足す）
--  ・app_settings の company_mail: 会社ごとの「通知メール ON/OFF・決裁者 ON/OFF・決裁者に届く金額（税抜）」
--    最初は TOHO シネマズだけ ON（決裁者に届くのは 3万円以上）。ほかの会社は OFF（設定が無い会社は OFF）

alter table public.notify_prefs add column if not exists approver_company text not null default '';
update public.notify_prefs set approver_company = 'TOHOシネマズ' where approver and approver_company = '';

create or replace function public.notify_prefs_guard()
returns trigger
language plpgsql
as $$
begin
  new.email := lower(new.email);
  -- アプリからの書き込み（ログインした人＝authenticated）で、菱熱でない時だけ守る（SQL Editor・GAS（service_role）はそのまま）
  if current_user in ('authenticated', 'anon') and not public.is_privileged() then
    if tg_op = 'INSERT' then new.approver := false; new.approver_company := '';
    else new.approver := old.approver; new.approver_company := old.approver_company; end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create table if not exists public.case_mail_extra (
  case_id    text not null,
  email      text not null,                    -- 小文字
  name       text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now(),
  primary key (case_id, email)
);
alter table public.case_mail_extra enable row level security;
drop policy if exists "case_mail_extra_ryonetsu" on public.case_mail_extra;
create policy "case_mail_extra_ryonetsu" on public.case_mail_extra for all to authenticated
  using (public.is_privileged()) with check (public.is_privileged());

insert into public.app_settings (key, value, updated_at)
values ('company_mail', '{"TOHOシネマズ": {"mail": true, "approver": true, "amount": 30000}}'::jsonb, now())
on conflict (key) do nothing;

-- 確かめ（結果の表）
select '決裁者（会社つき）' as "項目", (select count(*)::text || ' 人（' || coalesce(string_agg(distinct approver_company, '・'), '') || '）' from public.notify_prefs where approver) as "結果"
union all select '共有する人の表', (select count(*)::text || ' / 1' from information_schema.tables where table_schema = 'public' and table_name = 'case_mail_extra')
union all select '会社ごとの設定', (select coalesce(value::text, 'なし') from public.app_settings where key = 'company_mail');
