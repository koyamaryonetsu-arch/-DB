// 第110回 T班: 時代ごとの 敵の 強さの 倍率（docs/plan-r110-power.md の「T班の 実装メモ」）
//   新しい 強さの しくみ（職業レベルの ボーナス）で、人の 強さが 1〜2割 下がった。
//   第1部・第2部の ボスと フィールドの 魔物は、前と 同じ くらいの 勝ちやすさ・手ごたえに もどす ため、
//   魔物の レベルで 決まる 倍率を 攻撃力・魔力（atk）と HP（hp）に かける（shared/battle.js の addEnemies。1か所）
//   ・第3部の ボス戦（c9〜c11 の ボスが いる 戦い）は かけない（新しい 物さしで 1体ずつ 合わせた）
//   ・魔物だけの 戦い（魔物の 仲間 どうし など。人の キャラが いない）は かけない（魔物の 強さは かわって いない）
//   表は [レベル, 攻撃の 倍率, HPの 倍率]。あいだの レベルは まっすぐ つなぐ
//   （tools/sim-r110-era.mjs で 前〈メインの コード〉と 後を くらべて 決めた。時代ごとの 平均が 前の ±1割）
//   ボス: 第1部（〜Lv48）0.88・0.87 ／ 第2部の はじめ（Lv54。人が 超級職に なる ころ）0.76・0.8 ／ 第2部 0.8〜0.86 ／ 第3部の ころ（第1部・第2部の ボスでは ない 物 … 宝の洞窟・まぼろし など）0.88・0.9
export const ERA_BOSS = [
  [1, 0.88, 0.87],
  [48, 0.88, 0.87],
  [54, 0.76, 0.8],
  [62, 0.82, 0.85],
  [70, 0.86, 0.88],
  [78, 0.86, 0.86],
  [88, 0.8, 0.82],
  [97, 0.8, 0.82],
  [105, 0.88, 0.9],
  [130, 0.88, 0.9],
];
// フィールドの 魔物（ボスで ない 物。第3部の ころも）
export const ERA_FIELD = [
  [1, 0.85, 0.95],
  [15, 0.77, 0.92],
  [55, 0.8, 0.92],
  [75, 0.79, 0.92],
  [130, 0.83, 0.92],
];

// 第3部（第3部 第1章〜第3章）の 魔物（id が c9a_・c10r_・c11d_ … で はじまる）
//   第4部 第1章 第1幕 B班: 第4部の ボス（c12a_ …）も 同じく 新しい 物さしで 1体ずつ 合わせた ので 入れる（ボス戦は 倍率を かけない）
//   第4部 第2章 第1幕 B班: 第4部 第2章の ボス（c13a_ …）も 同じ
//   第5部 第1章の ボス（c15a_ …）も 同じ（第150回）
export const isPart3 = (sp) => /^c(9|1[012345])[a-z]/.test(sp || '');

function lerp(table, lv) {
  if (lv <= table[0][0]) return { atk: table[0][1], hp: table[0][2] };
  for (let i = 1; i < table.length; i++) {
    const [l1, a1, h1] = table[i];
    if (lv <= l1) {
      const [l0, a0, h0] = table[i - 1];
      const t = (lv - l0) / (l1 - l0);
      return { atk: a0 + (a1 - a0) * t, hp: h0 + (h1 - h0) * t };
    }
  }
  const z = table[table.length - 1];
  return { atk: z[1], hp: z[2] };
}
// その 魔物（戦いの 中の 形。lv は レベルを 合わせた あと）の 倍率
export function eraK(m) {
  return lerp(m.boss ? ERA_BOSS : ERA_FIELD, m.lv || 1);
}
// 倍率を かける（battle.js の addEnemies から）
export function eraScale(m) {
  const k = eraK(m);
  if (k.hp !== 1) m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * k.hp));
  if (k.atk !== 1) {
    m.atk = Math.round(m.atk * k.atk);
    m.mag = Math.round(m.mag * k.atk);
  }
  return m;
}
// この 戦いで 倍率を かけるか（allies … 味方〈戦いの 中の 形〉・enemies … はじめの 魔物の id）
//   boss … ボス戦か（第3部の 魔物が いる ボス戦は、ボスの いない 門の 番人 なども かけない）
export function eraOn(allies, enemies, MONSTERS, boss = false) {
  if (!allies.some((a) => a.kind !== 'monster' && !a.mon)) return false;
  return !(enemies || []).some((sp) => isPart3(sp) && (boss || MONSTERS[sp]?.boss));
}
