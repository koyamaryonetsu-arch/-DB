-- 種別の見直し（2026-12-02 小山さん）。何度実行しても同じ結果になります。案件の中身（内容・日付）は変わらず、LINE 通知も客先へのメールも出ません。
--  新規工事・更新案件 → 空調更新 ／ 修理 → 不具合 ／ メンテナンス → 保守 ／ タスク → メモ
--  （点検・改修・その他はそのまま。「その他」は、アプリの ☰ →「🏷 種別の振り直し」で AI が振り直す）

update public.cases set category = case category
    when '新規工事' then '空調更新' when '更新案件' then '空調更新'
    when '修理' then '不具合' when 'メンテナンス' then '保守' when 'タスク' then 'メモ' end
  where category in ('新規工事', '更新案件', '修理', 'メンテナンス', 'タスク');

-- 登録確認に溜まっているものも（表が無ければ何もしない）
do $$
begin
  if to_regclass('public.case_intake_pending') is not null then
    update public.case_intake_pending set category = case category
        when '新規工事' then '空調更新' when '更新案件' then '空調更新'
        when '修理' then '不具合' when 'メンテナンス' then '保守' when 'タスク' then 'メモ' end
      where category in ('新規工事', '更新案件', '修理', 'メンテナンス', 'タスク');
  end if;
end $$;

-- 確かめ（種別ごとの案件の数）
select coalesce(nullif(category, ''), '（空）') as "種別", count(*) as "案件の数"
from public.cases group by 1
order by array_position(array['空調更新','改修','不具合','保守','点検','メモ','その他','（空）'], coalesce(nullif(category, ''), '（空）')) nulls last, 1;
