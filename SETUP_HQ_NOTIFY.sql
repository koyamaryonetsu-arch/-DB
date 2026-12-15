-- 本社の人ごとの通知（2026-12-15 小山さん）。何度実行しても同じ結果になります。
--  ・notify_new:   新しい案件を登録した時に届く（ON/OFF）
--  ・notify_quote: 見積書を案件に付けた時に届く（ON/OFF）
--  ・quote_min:    見積りの通知が届く金額（税抜・この金額以上）。空なら見積りの通知は届かない
--  今の決裁者は、3つとも今までどおり（新規 ON・見積り ON・会社の金額 以上）にする
--  この3つは菱熱だけが変えられる（客先は自分の「全部止める」「案件ごとに止める」だけ）

alter table public.notify_prefs add column if not exists notify_new boolean not null default false;
alter table public.notify_prefs add column if not exists notify_quote boolean not null default false;
alter table public.notify_prefs add column if not exists quote_min numeric;

update public.notify_prefs p
   set notify_new = true, notify_quote = true,
       quote_min = coalesce((select (s.value -> p.approver_company ->> 'amount')::numeric from public.app_settings s where s.key = 'company_mail'), 30000)
 where p.approver and not p.notify_new and not p.notify_quote and p.quote_min is null;

create or replace function public.notify_prefs_guard()
returns trigger
language plpgsql
as $$
begin
  new.email := lower(new.email);
  -- アプリからの書き込み（ログインした人＝authenticated）で、菱熱でない時だけ守る（SQL Editor・GAS（service_role）はそのまま）
  if current_user in ('authenticated', 'anon') and not public.is_privileged() then
    if tg_op = 'INSERT' then new.approver := false; new.approver_company := ''; new.notify_new := false; new.notify_quote := false; new.quote_min := null;
    else new.approver := old.approver; new.approver_company := old.approver_company;
         new.notify_new := old.notify_new; new.notify_quote := old.notify_quote; new.quote_min := old.quote_min; end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- 確かめ（結果の表）
select '列' as "項目", (select count(*)::text || ' / 3' from information_schema.columns where table_schema = 'public' and table_name = 'notify_prefs' and column_name in ('notify_new', 'notify_quote', 'quote_min')) as "結果"
union all select '通知が届く本社の人', (select count(*)::text || ' 人（新規 ' || count(*) filter (where notify_new) || '・見積り ' || count(*) filter (where notify_quote) || '）' from public.notify_prefs where approver);
