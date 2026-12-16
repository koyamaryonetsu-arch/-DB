-- 見るだけ（何も変えません）。TOHO-0144 のステータスと日付、手で選んだステータスが残っている案件
select c.case_no as "番号", c.theater as "劇場", coalesce(c.status_override, '（自動）') as "手で選んだステータス",
       c.survey_date as "調査日", c.survey_adjusting as "調査日調整中", c.quote_date as "見積り提出日", c.estimate_amount as "見積り金額",
       c.order_date as "受注日", c.schedule_adjusting as "日程調整中", c.category as "種別", c.memo as "社内メモ", c.content as "内容", c.status_override is not null as "手で選んだ", c.work_start_date as "作業開始", c.work_end_date as "作業終了",
       c.last_update_source as "最後に直した所", c.updated_at as "最後に直した時", c.created_at as "登録",
       c.initial_report_kubun as "初動区分", c.initial_report_at as "初動報告",
       c.date_history::text as "回数の記録",
       (select string_agg(f.kind || '：' || f.name || '（' || to_char(f.created_at at time zone 'Asia/Tokyo', 'MM/DD HH24:MI') || '）', ' ／ ' order by f.created_at)
          from public.case_files f where f.case_id = c.id::text and f.deleted_at is null) as "付けた書類"
  from public.cases c
 where c.company = 'TOHOシネマズ' and c.case_no = 144;
