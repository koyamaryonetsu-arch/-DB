-- 内容・社内メモの言葉で「受注」にする（2026-12-23 小山さん。TOHO の案件も、この仕組みを入れたあとに書かれた言葉から）。何度実行しても同じ結果になります。通知は出ません。
--  ・「注文受領」「注文頂いた」「注文いただいた」「ご発注いただいた」「受注」などが新しく書かれたら、受注日（空の時だけ）に今日を入れる → ステータスは「受注」
--  ・「受注後4週間」「受注生産」「未受注」「受注したら」「ご発注いただいた場合」などは数えない。「統合元の情報」の中も見ない
--  ・今ある案件: TOHO 以外で、受注日・作業日・請求書がまだの案件だけ（TOHO は変えない）。受注日は、社内メモのその言葉の前にある日付（【AI自動更新 2026-12-16】など）。無ければ今日（下の表に出すので、違っていたらアプリで直す）

begin;
create or replace function public.case_has_order_word(t text)
returns boolean
language sql
immutable
as $$
  select coalesce(t, '') ~ ('(?:注文書?[をの]?受領(?!次第|後|前|待ち|予定|した?ら|した場合|した際|して(?:いない|いません|おりません)|でき|なし|日)'
    || '|(?:注文|発注)書?[をも]?(?:頂|いただ)(?:いた(?!ら|場合|際|後|とき|時|上)|きました(?!ら|場合|際|後)|いており(?!ません)|いてい(?!ない|ません)|き[、,]?(?:誠に|まことに)?ありがとう)'
    || '|(?<![未非])受注(?:しました(?!ら|場合|際)|した(?!ら|場合|際|後|とき|時|い|く|上)|いたしました(?!ら)|致しました(?!ら)|済|となりました|になりました|決定(?!後|次第|前)|確定(?!後|次第|前)|(?=[。、．，!！）)」】[:space:]]|$)))')
$$;

-- 新しく足された文（書き足し・新しい行）。「統合元の情報」は見ない
create or replace function public.case_added_text(o0 text, n0 text)
returns text
language sql
immutable
as $$
  with t as (select btrim(replace(public.case_own_text(o0), E'\r', ''), E' \n\t　') o, btrim(replace(public.case_own_text(n0), E'\r', ''), E' \n\t　') n)
  select case when o = n then '' when o <> '' and left(n, length(o)) = o then substr(n, length(o) + 1)
    else (select coalesce(string_agg(l, E'\n' order by i), '') from unnest(string_to_array(n, E'\n')) with ordinality a(l, i) where btrim(l) <> '' and not (l = any (string_to_array(o, E'\n')))) end from t
$$;

create or replace function public.cases_order_word()
returns trigger
language plpgsql
as $$
begin
  if new.order_date is not null or coalesce(new.last_update_source, '') = 'merge' then return new; end if;
  if tg_op = 'INSERT' then
    -- アプリの保存（あれば上書き）は、もうある案件でも先に INSERT としてここに来る。その時は何もしない（新しく書かれたかは、このあとの UPDATE で見る）
    if exists (select 1 from public.cases c where c.id = new.id) then return new; end if;
    if public.case_has_order_word(public.case_own_text(new.content)) or public.case_has_order_word(public.case_own_text(new.memo)) then new.order_date := (now() at time zone 'Asia/Tokyo')::date; end if;
  elsif old.order_date is null and (public.case_has_order_word(public.case_added_text(old.content, new.content)) or public.case_has_order_word(public.case_added_text(old.memo, new.memo))) then
    new.order_date := (now() at time zone 'Asia/Tokyo')::date;
  end if;
  return new;
end;
$$;
-- ほかの仕組み（手で選んだステータスを自動に戻す・観察をはずす）より先に動かす（名前の順）
drop trigger if exists cases_a_order_word on public.cases;

create temp table order_word_fill on commit preserve rows as
  select c.id, coalesce((case when w.hit = E'\x01' then null else (
      select max(m.a[1]) from regexp_matches(split_part(public.case_own_text(c.memo), w.hit, 1), '(\d{4}-\d{2}-\d{2})】', 'g') with ordinality as m(a, i)
       where m.i = (select count(*) from regexp_matches(split_part(public.case_own_text(c.memo), w.hit, 1), '(\d{4}-\d{2}-\d{2})】', 'g'))) end)::date, (now() at time zone 'Asia/Tokyo')::date) as d, w.hit <> E'\x01' as from_memo
    from public.cases c
    cross join lateral (select coalesce((select l from unnest(string_to_array(public.case_own_text(c.memo), E'\n')) with ordinality a(l, i) where public.case_has_order_word(l) order by i desc limit 1), E'\x01') as hit) w
   where coalesce(c.company, '') <> 'TOHOシネマズ' and c.order_date is null and c.work_start_date is null and c.work_end_date is null and c.invoice_date is null
     and coalesce(c.status_override, '') not in ('取り下げ', '失注') and (w.hit <> E'\x01' or public.case_has_order_word(public.case_own_text(c.content)));
alter table public.cases disable trigger user;
update public.cases c set order_date = f.d from order_word_fill f where f.id = c.id;
alter table public.cases enable trigger user;
create trigger cases_a_order_word before insert or update on public.cases for each row execute function public.cases_order_word();
commit;

-- 確かめ（結果の表）
select 0 as "順", '仕組み' as "項目", (select count(*)::text || ' / 1' from pg_trigger where tgname = 'cases_a_order_word' and tgenabled <> 'D') as "結果"
union all select 1, 'cases の仕組みが動いている', (select count(*) filter (where tgenabled <> 'D')::text || ' / ' || count(*)::text from pg_trigger where tgrelid = 'public.cases'::regclass and not tgisinternal)
union all select 1, '受注日が入ると、手で選んだステータスが自動に戻る', (select case when prosrc like '%order_date%' then 'OK' else '⚠ 前の版（SETUP_ORDER.sql を入れ直す）' end from pg_proc where proname = 'cases_auto_status')
union all select 2, '今回 受注日を入れた案件', (select count(*)::text || ' 件' from order_word_fill)
union all select 3, coalesce(c.company, '') || '-' || lpad(coalesce(c.case_no, 0)::text, 4, '0') || ' ' || coalesce(c.theater, '') || ' ' || coalesce(c.title, ''),
  '受注日 ' || f.d || case when f.from_memo then '' else '（日付が分からないので今日）' end
  || case when coalesce(c.status_override, '') <> '' then '・手で選んだ「' || c.status_override || '」のまま' when c.kw_status <> '' then '・「' || c.kw_status || '」のまま' when c.hold_flag then '・「保留」のまま' else '' end
  from order_word_fill f join public.cases c on c.id = f.id
order by 1, 2;
