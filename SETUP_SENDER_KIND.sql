-- 初動報告が要る案件を「だれから来た話か」で決める（2026-12-22 小山さん）。何度実行しても同じ結果になります。案件の中身は変わらず、通知も出ません。
--  ・sender_kind: theater＝劇場 / callcenter＝コールセンター（セントラル・アイ） / toho＝TOHO の人だが劇場か本社か分からない
--                 hq＝本社 / ryonetsu＝菱熱工業 / other＝そのほか / none＝菱熱が「初動報告は不要」にした / 空＝この仕組みの前の案件
--  ・初動報告が要るのは、TOHO の自動登録の案件のうち theater・callcenter・toho・空 だけ
--  ・差出人のメールアドレスは入れない（種類だけ）
alter table public.cases add column if not exists sender_kind text not null default '';
alter table public.case_intake_pending add column if not exists sender_kind text not null default '';

-- 確かめ（結果の表）
select '足した列' as "項目", (select count(*)::text || ' / 2' from information_schema.columns where table_schema = 'public' and column_name = 'sender_kind' and table_name in ('cases', 'case_intake_pending')) as "結果"
union all select '初動報告がまだの案件（今）', (select count(*)::text || ' 件' from public.cases where origin = 'auto' and company = 'TOHOシネマズ' and initial_report_at is null and coalesce(category, '') not in ('メモ', 'タスク') and coalesce(status, '') not in ('完了', '入金済', '取り下げ', '失注'));
