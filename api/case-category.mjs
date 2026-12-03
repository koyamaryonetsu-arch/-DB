// 種別を AI で決める（2026-12-02 種別の見直し。「その他」の案件の振り直しに使う）
//   { items: [{ id, title, content, estimate_name, theater }] } → { ok, results: [{ id, category, confidence, reason }] }（保存はしない。アプリが保存する）
// 認証: Authorization: Bearer <Supabaseのユーザーaccess_token>（@ryonetsu.com）
import { claudeJson } from '../lib/claude.mjs';
import { CATEGORIES, CATEGORY_RULES } from '../lib/categories.mjs';

const AI_MODEL = 'claude-sonnet-5-5';
const AI_MODEL_PREV = 'claude-sonnet-5';
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://hykjpadvbficiiuockhj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5a2pwYWR2YmZpY2lpdW9ja2hqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNDUyMTYsImV4cCI6MjA5NTcyMTIxNn0.xrFZ7SChyYBKIyQbVzNq9vToEAQxG6zveUr9B2lRbYY';
export const MAX_ITEMS = 25;
const AI_CATS = CATEGORIES.filter((c) => c !== 'メモ');

export const CATEGORY_SYSTEM = [
  'あなたは、映画館（シネコン）の空調設備の保守・工事会社「菱熱工業」で、案件の「種別」を決める担当者です。',
  '種別は次のどれか1つ。決まり:',
  ...CATEGORY_RULES.map((r) => '・' + r),
  '案件名・内容・見積り名を読んで決める。迷う時は confidence を低く（0.6 より下）して、reason に何と何で迷ったかを短く書く。',
  'はっきり分かる時だけ confidence を 0.8 以上にする。決まった JSON の形で答える。id はそのまま返す。'
].join('\n');
const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['results'],
  properties: { results: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['id', 'category', 'confidence', 'reason'],
    properties: { id: { type: 'string' }, category: { type: 'string', enum: AI_CATS }, confidence: { type: 'number' }, reason: { type: 'string' } } } } }
};

export async function decideCategories(items, call) {
  if (!items.length) return [];
  const content = items.map((x) => `- id=${x.id}　会社: ${x.company || ''}　劇場: ${x.theater || ''}\n  案件名: ${String(x.title || '').slice(0, 80)}\n  見積り名: ${String(x.estimate_name || '').slice(0, 80)}\n  内容: ${String(x.content || '').replace(/\s+/g, ' ').slice(0, 500) || '（空）'}`).join('\n');
  const out = await (call || claudeJson)({ model: AI_MODEL, prevModel: AI_MODEL_PREV, system: CATEGORY_SYSTEM, content: '次の案件の種別を決めてください。\n\n' + content, schema: SCHEMA, effort: 'low', maxTokens: 8000 });
  if (out.error) throw new Error(out.error);
  const ids = new Set(items.map((x) => String(x.id)));
  const coOf = {}; items.forEach((x) => { coOf[String(x.id)] = x.company || ''; });
  return ((out.data && out.data.results) || []).filter((r) => r && ids.has(String(r.id)) && AI_CATS.indexOf(r.category) !== -1)
    .map((r) => ({ id: String(r.id), category: r.category === 'プロジェクト' && coOf[String(r.id)] !== 'TOHOシネマズ' ? '空調更新' : r.category, confidence: Math.max(0, Math.min(1, Number(r.confidence) || 0)), reason: String(r.reason || '').slice(0, 120) }));
}

async function isRyonetsuUser(token) {
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } });
    if (!r.ok) return false;
    const u = await r.json();
    return !!(u && u.id && /@ryonetsu\.com$/i.test(String(u.email || '')));
  } catch (e) { return false; }
}

export default async function handler(req, res, deps) {
  deps = deps || {};
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const token = String(req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
  if (!token || !(await (deps.isUser || isRyonetsuUser)(token))) return res.status(401).json({ error: 'Unauthorized' });
  if (!process.env.ANTHROPIC_API_KEY && !deps.call) return res.status(500).json({ error: 'ANTHROPIC_API_KEY 未設定' });
  const items = (Array.isArray((req.body || {}).items) ? req.body.items : []).slice(0, MAX_ITEMS)
    .map((x) => ({ id: String(x.id || ''), title: x.title || '', content: x.content || '', estimate_name: x.estimate_name || '', theater: x.theater || '', company: x.company || '' })).filter((x) => x.id);
  if (!items.length) return res.status(400).json({ error: 'items がありません' });
  try {
    const results = await decideCategories(items, deps.call);
    return res.status(200).json({ ok: true, results, model: AI_MODEL });
  } catch (e) {
    console.error('case-category', e);
    return res.status(500).json({ error: String(e.message || e) });
  }
}
