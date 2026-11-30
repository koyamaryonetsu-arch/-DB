-- ららぽーと横浜の「劇場の連絡先」を劇場の番号にする（2026-11-30 小山さん）。何度実行しても同じ結果になります。
--  今の連絡先（菱熱工業・大和経由の携帯）は、劇場の備考（劇場カルテのメモ）に移して残す。案件は変わらず、通知も出ません。

insert into public.theater_notes (company, theater, kind, body, evidence, origin, created_by)
select t.company, t.name, 'note',
       '連絡先（もとの「劇場の連絡先」）: ' || trim(regexp_replace(t.theater_phone, '\s*/\s*FAX\s*045-929-1241\s*$', '')),
       '2026-11-30 劇場の連絡先を劇場の番号にした時に移した', 'manual', 'claude'
from public.theaters t
where t.name = 'TOHOシネマズ ららぽーと横浜' and t.theater_phone like '%大和経由%'
  and not exists (select 1 from public.theater_notes n where n.theater = t.name and n.body like '連絡先（もとの「劇場の連絡先」）%');

update public.theaters set theater_phone = 'TEL 045-929-1240 / FAX 045-929-1241'
where name = 'TOHOシネマズ ららぽーと横浜' and theater_phone like '%大和経由%';

-- 確かめ（1行）
select t.theater_phone as "劇場の連絡先（TEL 045-929-1240 ならOK）",
       (select count(*) from public.theater_notes n where n.theater = t.name and n.body like '連絡先（もとの「劇場の連絡先」）%') as "備考に移した（1 ならOK）"
from public.theaters t where t.name = 'TOHOシネマズ ららぽーと横浜';
