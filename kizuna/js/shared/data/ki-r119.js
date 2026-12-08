// 第119回 R8: ためた 気（c.ki）で ドラゴンボールの 技 ぜんぶが 強く なる（家族の 声 2026-12-08。docs/plan-r118-trim.md の「R8の 実装メモ」）
//   ・気を ためるのは 伝説の超勇者の「気をためる」（abilities-phantom-a.js の sh_ki。type 'kiCharge'。1回で 1だんかい・KI_MAX まで）
//   ・前は ためた 気が 効くのは かめはめデイン（と ひらめきの 雷光かめはめ斬り）だけ だった。
//     今は ドラゴンボールの 職業（KI_JOBS）の 攻撃の 技 ぜんぶ（物理・元気玉）に 効く。1だんかいごとに 威力 ＋KI_RATE（かめはめデインと 同じ）
//   ・使うと 気は 0 に もどる（かめはめデインと 同じ）。補助の 技（気を高める・ぶ空術 など）では へらない
//   ・KI_JOBS … 作品の しるし ドラゴンボール（data/rivals-r88.js の 回ろうの とびら work: 'dragonball' の jobs）。テストで 同じ かを たしかめる
//   ・ここは データだけ（import なし）。戦いの 計算は shared/battle-ki.js
export const KI_MAX = 3;
export const KI_RATE = 0.45;
export const KI_JOBS = ['saiyan', 'super_saiyan', 'ss2', 'ss3'];
const KI_JOB_SET = new Set(KI_JOBS);

const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
const DMG = new Set(['phys', 'genki']);
// 自分で ki を 持つ 技（かめはめデイン・雷光かめはめ斬り。その 技の 数の まま）
export const ownKi = (a) => partsOf(a?.effect).some((p) => p.ki);
// ドラゴンボールの 攻撃の 技（ここで 気が 効く ように なる 技）
export const kiBoosted = (a) => !!a && KI_JOB_SET.has(a.job) && !ownKi(a) && partsOf(a.effect).some((p) => DMG.has(p.type));
// 気で 強く なる 技（どちらでも）
export const kiSkill = (a) => kiBoosted(a) || ownKi(a);
// ためた 気で 何倍に なるか（lv … ためた 数）
export const kiMult = (lv, rate = KI_RATE) => 1 + rate * Math.max(0, Math.min(KI_MAX, lv || 0));

// 説明に 足す 1文（技の 説明の さいごの 1行〈第114回の 型・場面〉の 前に 入れる。master-r114.js の setOne）
export const KI_NOTE = `ためた気があると強くなる（${KI_MAX}だんかいで${kiMult(KI_MAX)}倍。使うと気は0にもどる）。`;
export const kiNote = (a) => (kiBoosted(a) ? KI_NOTE : '');

// 第114回・第117回の 説明の 作り直しが ない 技に 足す（abilities.js の さいご。1回だけ）
export function applyKiNotes(abilities) {
  for (const a of Object.values(abilities)) {
    if (!kiBoosted(a) || a.idLine || String(a.desc || '').includes(KI_NOTE)) continue;
    a.desc = `${a.desc || ''}${KI_NOTE}`;
  }
}
