




import { ARENA_OPEN_FLAG, ARENA_LEGEND_RANK, rankCleared, bestRank, rankLabel } from './arena.js?v=fa5bfdad8296';

export const ARENA_HOOKS = {};
const call = (k) => [['call', (run) => ARENA_HOOKS[k]?.(run)]];
const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);

export const ARENA_STORY_SCRIPTS = ['arena_desk'];

export const ARENA_SCRIPTS = {

arena_desk: () => call('desk'),

arena_bet: () => call('bet'),

arena_wall: () => [
...N('かべに、闘技場を勝ち抜いた者たちの名前が、刻まれている…。'),
...call('wall'),
],

arena_sign: () => N('サファラ闘技場\n「大会、始まりました！ランク戦は受付へ」\n「かけ試合は、砂の闘技場の奥で」'),

arena_fan1: (x) => S('観客のおじさん', bestRank(x.c) >= 5
? `おお、あんたは${x.c.name}！\nランク5を勝ち抜いた、闘技場の王者じゃないか！`
: '水がもどって、闘技場もにぎやかになったなあ！\nやっぱり、大会はこうでなくちゃ！'),
arena_fan2: (x) => S('観客の女の子', rankCleared(x.c, 1)
? 'さっきの戦い、見てたよ！\nかっこよかったー！'
: 'ランク1の王者は、受付の前にいる力自慢の戦士なんだって！\n腕の太さは、わたしの3倍よ！'),
arena_fan3: () => S('物知りの観客', 'ランク5の上には「伝説の部」があるらしい。',
'昔、この闘技場で1度も負けなかった「伝説のチャンピオン」が、\n今も、どこかで強い者を待っているんだとさ。'),
};


export function fighterTalk(x) {
if (rankCleared(x.c, 1)) {
return S('力自慢の戦士', 'お、おまえたちか…！\nおれに勝つとは、なかなかやるじゃないか。',
bestRank(x.c) >= ARENA_LEGEND_RANK ? 'しかも、伝説のチャンピオンにまで勝ったって！？\nおれも、もっと鍛え直さないとな！' : 'だが、上のランクの王者たちは、おれよりずっと強いぞ。\n気をぬくなよ！');
}
return S('力自慢の戦士', 'ついに大会が始まったぞ！\nおれはランク1の王者、力自慢の戦士さまだ！',
'挑戦したいなら、受付で申し込みな。\nおれは、3戦目で待っているぜ！');
}
export const arenaOpenFor = (x) => x.flag(ARENA_OPEN_FLAG);
export { rankLabel };
