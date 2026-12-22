





export const EXP_RATES = [1, 0.75, 0.5, 0.25, 0.1];
export const EXP_RATE_NAMES = { 1: '普通', 0.75: '0.75倍', 0.5: '0.5倍', 0.25: '0.25倍', 0.1: '0.1倍' };

export const EXP_RATE_NOTES = {
1: '今までどおり',
0.75: '少しレベルが上がりにくい',
0.5: 'レベルが上がりにくい',
0.25: 'かなりレベルが上がりにくい',
0.1: 'とてもレベルが上がりにくい',
};
export const ENEMY_RATES = [1, 1.2, 1.5, 2];
export const ENEMY_RATE_NAMES = { 1: '普通', 1.2: 'ハード', 1.5: 'ベリーハード', 2: 'スーパーハード' };

export const ENEMY_RATE_NOTES = {
1: '今までどおりの強さ',
1.2: '敵が1.2倍の強さ。少し手ごわい',
1.5: '敵が1.5倍の強さ。かなり手ごわい',
2: '敵が2倍の強さ。とても手ごわい',
};

export function difficultyOf(c) {
const d = c?.difficulty || {};
return {
mainMarks: d.mainMarks !== false,
subMarks: d.subMarks !== false,
exp: EXP_RATES.includes(d.exp) ? d.exp : 1,
enemy: ENEMY_RATES.includes(d.enemy) ? d.enemy : 1,
};
}


export function normDifficulty(prev, msg) {
const d = { ...difficultyOf({ difficulty: prev }) };
if (typeof msg?.mainMarks === 'boolean') d.mainMarks = msg.mainMarks;
if (typeof msg?.subMarks === 'boolean') d.subMarks = msg.subMarks;
if (EXP_RATES.includes(msg?.exp)) d.exp = msg.exp;
if (ENEMY_RATES.includes(msg?.enemy)) d.enemy = msg.enemy;
if (d.mainMarks && d.subMarks && d.exp === 1 && d.enemy === 1) return undefined;
return d;
}




export const REWARD_EXP_RATE = 0.6;
export const REWARD_GOLD_RATE = 0.7;

export function rewardExp(exp) {
return exp > 0 ? Math.max(1, Math.round(exp * REWARD_EXP_RATE)) : 0;
}

export function rewardGold(gold) {
return gold > 0 ? Math.max(1, Math.round(gold * REWARD_GOLD_RATE)) : 0;
}


export function scaleExp(c, exp) {
if (!(exp > 0)) return 0;
return Math.max(1, Math.round(exp * difficultyOf(c).exp));
}


export function visibleMarks(c, marks) {
const d = difficultyOf(c);

return marks.filter((m) => (m.kind === 'main' ? d.mainMarks : m.kind === 'ask' || d.subMarks));
}




export function strengthenEnemy(m, rate) {
if (!m || !(rate > 1) || !ENEMY_RATES.includes(rate)) return m;
const up = (v) => Math.round((v || 0) * rate);
m.maxHp = Math.max(1, up(m.maxHp));
m.hp = Math.min(m.maxHp, Math.max(1, up(m.hp)));
m.maxMp = up(m.maxMp);
m.mp = Math.min(m.maxMp, up(m.mp));
m.atk = up(m.atk);
m.dfn = up(m.dfn);
m.agi = up(m.agi);
m.mag = up(m.mag);
m.healPow = up(m.healPow);
return m;
}
