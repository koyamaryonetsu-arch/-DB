














import { JOBS, JOB_MAX_LEVEL, JOB_TOP_LEVEL } from './jobs.js?v=920969a41edb';
import { jobLabel } from '../job-label.js?v=920969a41edb';

export const TRIAL_MIN_TIER = 2;



export const TRIALS = [
{ n: 1, name: '一の試練', needLv: 10, cap: 15, enc: 'job_trial_1', lv: 50 },
{ n: 2, name: '二の試練', needLv: 15, cap: 20, enc: 'job_trial_2', lv: 58 },

{ n: 3, name: '三の試練', needLv: 20, cap: 25, enc: 'job_trial_3', lv: 70, flag: 'c6_clear' },
];

export const TRIAL_FLAG_TEXT = { c6_clear: '第6章のたびを終えて' };
if (TRIALS[TRIALS.length - 1].cap > JOB_TOP_LEVEL) throw new Error('JOB_TOP_LEVEL too small');

const int = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);


export function trialJob(id) {
return (JOBS[id]?.tier || 0) >= TRIAL_MIN_TIER;
}


export function trialsCleared(id, info) {
return trialJob(id) ? Math.min(TRIALS.length, int(info?.tr)) : 0;
}


export function jobCapOf(id, info) {
const t = trialsCleared(id, info);
return t ? TRIALS[t - 1].cap : JOB_MAX_LEVEL;
}
export function jobLevelCap(char, id = char?.job) {
return jobCapOf(id, char?.jobs?.[id]);
}

export function jobTopCap(id) {
return trialJob(id) ? TRIALS[TRIALS.length - 1].cap : JOB_MAX_LEVEL;
}


const UP_KEYS = ['str', 'def', 'agi', 'mag', 'heal'];

const upCache = new Map();
export function jobUpKeys(id) {
if (upCache.has(id)) return upCache.get(id);
const j = JOBS[id];
let keys = [];
if (j?.upStats) keys = j.upStats.slice(0, 2);
else if (j) keys = [...UP_KEYS].sort((a, b) => (j.mods[b] || 0) - (j.mods[a] || 0) || UP_KEYS.indexOf(a) - UP_KEYS.indexOf(b)).slice(0, 2);
upCache.set(id, keys);
return keys;
}


export function jobUpStats(id, lv) {
const n = Math.max(0, Math.min(int(lv), JOB_TOP_LEVEL) - JOB_MAX_LEVEL);
const out = {};
if (!n) return out;
const [a, b] = jobUpKeys(id);
if (a) out[a] = n;
if (b) out[b] = (out[b] || 0) + Math.ceil(n / 2);
return out;
}



export const TITLE_LEVELS = [15, 20, 25];
export function titleFor(id, lv, who = null) {
const name = jobLabel(id, who);
if (!name || !trialJob(id)) return '';
if (lv >= 25) return `至高の${name}`;
if (lv >= 20) return JOBS[id].tier >= 3 ? `真の${name}` : `伝説の${name}`;
if (lv >= 15) return `熟練の${name}`;
return '';
}
export function jobTitle(char, id = char?.job) {
return titleFor(id, char?.jobs?.[id]?.lv || 1, char);
}



export function trialName(id, n, who = null) {
return `${jobLabel(id, who)}の${TRIALS[n - 1]?.name || ''}`;
}

export function masterName(id, who = null) {
return `${jobLabel(id, who)}の師匠`;
}
export const PHANTOM_NAME = '師匠のまぼろし';


export const TRIAL_WORDS = {
dragon_knight: '竜の力は、心がゆれると、ただの暴れる火になる。',
archmage: '大きな呪文ほど、静かな心で唱えるのだ。',
high_priest: 'いやす手は、だれよりも強くなければならぬ。',
god_hand: 'こぶしに神が宿るかどうかは、心しだいだ。',
summoner: '天と地の精霊は、本当に強い者にしか答えぬ。',
magic_swordsman: '闇の剣は、自分の心の闇に勝った者だけのものだ。',
guardian: '守りの頂点とは、仲間の前で倒れぬこと。',
hero: '勇者とは、仲間のために一歩前へ出る者のことだ。',
monster_master: '魔物と心を通わせる者よ。わたしの声も聞こえるか。',
star_diva: '星の歌は、心がふるえたときにだけひびく。',
sword_master: '剣の道に、終わりはない。',
shogun: '天下とは、人の心を一つにすることだ。',
shacho: '会社のトップは、だれよりも走り回るものだ。',
nitoryu: '投げて、打って、走る。全部で世界一をめざせ！',
highschooler: '青春とは、ためらわずにぶつかることだ！',
career: '国を動かす者は、だれよりも足で働くのだ。',
fruit_idol: 'カラフルなかがやきで、みんなを元気にしなさい！',
storm_idol: '嵐のように、ステージをかけぬけろ！',
keikyu_driver: '120キロでも、心はいつも安全運転だ。',
star_chef: '料理は、食べる人の笑顔で完成する。',
tatakiage: 'ゼロから作った者は、何度でも立ち上がれる。',
m1_champion: '笑いは、粘り強い練習から生まれるんや！',
daikenja: '知れば知るほど、知らないことが増える。それが賢者の道だ。',
datenshi: '落ちた天使にしか見えない空も、あるのだよ。',
ss2: '稲妻の力は、いかりではなく、守る心から来る。',
ryonetsu: '空調も省エネも、見えない所でこそ手をぬかない。',
rubber: '伸びる体には、のびのびした心が大事だ！',
black_star: 'たまには休め。それも、強さの秘密だ。',
enbashira: '心を燃やせ。倒れても、また立ち上がれ！',
black_org: '黒いコートの下に、本当の力を隠しておけ。',
doraemon: 'ひみつ道具より大事なのは、優しい心だよ。',
kinniku_kappa: '筋肉は、毎日の積み重ねでできている！',
konoha: '木の葉の忍びは、仲間を決して見捨てない。',
himura: '人を守るための剣。その重さを知れ。',
kaito_kid: '月夜のショーは、いつも一番美しくなければ。',
harry: '魔法は、勇気と一緒に使うものだ。',
fullmetal: '何かを手に入れるには、同じだけの何かが必要だ。',
sailor_moon: '月の力は、愛と勇気でかがやくのよ！',
loto_hero: 'ロトの名をつぐ者よ。その名の重さに負けるな。',
ss3: '長い金色の髪は、どこまでも強くなりたい心のしるしだ。',
nika: '自由に、楽しく！太陽の神は、いつも笑っている！',
maou: '光と闇、両方を知る者だけが王になれる。',
facility_genius: '建物の全てを見守る目は、休まず、ゆだんせず。',
hakaishin: '破壊とは、新しいものを作るための始まりだ。',
hinokami: '日の呼吸は、全ての呼吸の始まり。たゆまず続けよ。',
hokage: '里の長は、だれよりも里を大切に思う者だ。',
abarenbo_shogun: '成敗！…の前に、まずは人の話を聞くのだ。',
hiten: '飛天御剣流は、人々を守るためにある。',
homeroom_3b: 'おまえたちは、くさったミカンなんかじゃない！',

ryumajin: '竜の力も魔の力も、守りたい者のためにふるうのだ。',
neo_queen: '本当の強さは、だれかをいやすやさしさの中にあるのよ。',

snow_queen: 'こわがらないで。その力は、だれかを守るためにあるの。',
fifth_spirit: '風も火も水も大地も、つながってこそ1つの世界になるのです。',

keikyu_president: 'お客様の安全と笑顔を運ぶのが、社長の一番の仕事だ。',
hall_of_fame: '記録よりも、みんなの記憶に残る選手になれ。',

mario: 'おひめさまだって、ときには自分で走り出すものよ。',

tenkou_tsukai: '天気は、みんなの暮らしを守るために操るのだ。',
meitantei: '真実はいつも1つ。見えないなぞを、推理で明かすのだ。',

cosmic_okan: 'しかるのも、ごはんを作るのも、全部愛や。',
chaos_creator: 'こわすことをおそれるな。作るための一歩だ。',
dream_stadium: '満員のスタンドが、きみの終点で待っている。',
weather_god: '空の顔は、心の顔。晴れの日も雨の日もある。',

pirate_king: '自由とは、仲間と一緒に、どこまでも行けることだ！',
super_hero: '雷も気も、守りたい者がいるから強くなれる。',
sun_hokage: '日の呼吸も忍術も、受け継いだ人たちの思いでできている。',
facility_ai: '一番の最適化は、みんなの笑顔を守ることです。',

detective_king: '真実は、目ではなく心で見抜くものだ。',
galaxy_queen: '星の光は、遠くの仲間にも届くのよ。',
grand_magus: '2つの呪文を、1つの心で唱えるのだ。',
sword_saint: '会心の一撃は、心がすんだときに生まれる。',

new_kawaii: 'かわいいは、だれかを笑顔にしたときに一番かがやくのよ。',
smap: '1人1人ちがう花だから、5つそろうと強いんだ。',
oogosho: '笑いは、相手をよく見ることから始まるんや。',
five_star_chef: '料理は、食べる人の笑顔を思い浮かべて作るものだ。',

guard_god: '守るとは、だれよりも前に立ち、だれよりも長く立っていることだ。',
kenshin: '光だけでも、闇だけでもない。2つを知る者が、本当の剣士だ。',
poke_master: '魔物は道具じゃない。一緒に旅をする、大切な友達だ。',
sennen_mage: '魔法は、楽しいと思う心で強くなる。千年たっても、同じだよ。',

gekka: '本当のマジックは、見る人を笑顔にするものだ。',
nobu_dora: 'ひみつ道具は、友達のために使うんだよ。',
kappa_king: '大王の力は、川のみんなを守るためにあるのじゃ。',
truth_gate: '真理とは、全ては一つで、一つは全てということだ。',
rosetta: '星は遠くても、いつもあなたを見守っているわ。',

koan_zero: '影で守る者は、だれにもほめられなくても、真っ直ぐ立つのだ。',
hyper_rescue: '助けに行く者が、まず自分の身を守れ。それがプロだ。',
top_streamer: '見てくれる人の数より、一人一人の笑顔を大事にしなさい。',
triple_face: 'どの顔の自分も、本当の自分だ。守りたいものは1つ。',
hikeshi_god: '火を消す者は、だれよりも熱い心をもて。',
world_streamer: '画面の向こうには、世界中の友達がいる。それを忘れるな。',

esports_king: '勝っても負けても「ありがとう」と言える者が、本当の王者だ。',
gold_cardman: 'ポイントも力も、毎日の積み重ねで金色にかがやく。',
psychicer: '心の声が聞こえても、選ぶのは優しい言葉だ。',
game_god: 'ゲームは、みんなで楽しむためにある。セーブも忘れずにな。',
black_cardman: 'たくさん持つ者ほど、みんなのために使うのだ。',
saiki: '大きな力は、こっそりだれかのために使えばいい。',
};

Object.assign(TRIAL_WORDS, {
souri: 'リーダーは、一番多くの人の声を聞く者だ。',
kaichou: 'お金は、みんなを笑顔にするために使うものだ。',
hatarakikata: 'よく働き、よく休む。それが一番強い。',
ano_kata: '秘密を守れる者だけが、本当の強さを知る。',
});

Object.assign(TRIAL_WORDS, {
inuyasha: '刀は、守りたいものがある時に、一番強くなるのだ。',
bakuryuha: '妖怪の力も、人の心も、どちらもおまえの力だ。',
});

Object.assign(TRIAL_WORDS, {
yaiba: '玉は道具ではない。どの玉の力も、心をこめて使うのだ。',
ryujin_samurai: '7つの玉をそろえても、サムライの魂がなければ、ただの石だ。',
});

Object.assign(TRIAL_WORDS, {
nube: '鬼の手は、生徒を守る時だけ使うのだ。',
jigoku_sensei: 'おそろしい力も、優しい心で使えば、みんなを守る力だ。',
});

Object.assign(TRIAL_WORDS, {
taikobo: 'なまけてよい。だが、仲間を見る目だけは、休めるな。',
hoshin_gunshi: '軍師の強さは、ちえで仲間を守れることだ。',
});

Object.assign(TRIAL_WORDS, {
ranma: '水でもお湯でも、心は一つ。どんなすがたでも、真っ直ぐ戦え。',
hiryu_master: 'あつくなった相手ほど、すきが大きい。心は、静かな水に。',
});

Object.assign(TRIAL_WORDS, {
yusuke: '霊丸は数が限られる。うつ時を見極めよ。',
makai_prince: '本当の強さは、仲間のために立ち上がる心だ。',
});

Object.assign(TRIAL_WORDS, {
enjutsushi: '炎は、こわすためでなく、守るためにともせ。',
rekka: '8ひきの火竜も、心が一つでなければ動かぬ。',
});

Object.assign(TRIAL_WORDS, {
lina: '唱える時は、あせらずに。大きな力ほど、待つ心がいる。',
doramata: '強い呪文より、よく食べよく休むこと。それが天才よ。',
});

Object.assign(TRIAL_WORDS, {
tenkaichi_king: 'うつ力も返す力も、あせらぬ心から生まれる。',
chaos_gunshi: '大きな呪文ほど、仲間を信じて待つのだ。',
});



Object.assign(TRIAL_WORDS, {
yokai_bridge: '守った思いは、力になる。仲間はおまえの風だ。',
ryujin_kenshi: '雷と炎、どちらも大切にする者が竜に選ばれる。',
});

import { kizunaMap } from './kizuna.js?v=920969a41edb';
Object.assign(TRIAL_WORDS, kizunaMap('trial'));
export const TRIAL_WORDS_MASC = {
sailor_moon: '月夜のしんしは、いつでも仲間を守るために現れるのだ。',
neo_queen: '王とは、一番前に立って、みんなを守る者だ。',
snow_queen: 'こわがるな。その力は、だれかを守るためにあるのだ。',
mario: '困っている人がいたら、まずはジャンプだ！',
galaxy_queen: '星の光は、遠くの仲間にも届くのだ。',

rosetta: '星から星へ、ジャンプでどこまでも行けるさ！',

doramata: '強い呪文より、よく食べよく休むこと。それが天才だ。',
};
export function trialWords(id, who = null) {
const masc = who?.look && typeof who.look === 'object' && who.look.body !== 1;
return (masc && TRIAL_WORDS_MASC[id]) || TRIAL_WORDS[id] || `${jobLabel(id, who)}の道を、真っ直ぐ進むのだ。`;
}






export function trialState(char, id = char?.job) {
const info = char?.jobs?.[id] || {};
const lv = info.lv || 1;
const cleared = trialsCleared(id, info);
const base = { job: id, tier: JOBS[id]?.tier || 0, lv, cap: jobCapOf(id, info), cleared, next: null, canTake: false, why: '', all: false };
if (!trialJob(id)) return { ...base, why: 'tier' };
if (cleared >= TRIALS.length) return { ...base, all: true, why: 'done' };
const next = TRIALS[cleared];
if (lv < next.needLv) return { ...base, next, why: 'lv' };
if (next.flag && !char?.flags?.[next.flag]) return { ...base, next, why: 'story' };
return { ...base, next, canTake: true };
}


export function clearTrial(char, id) {
const st = trialState(char, id);
if (!st.canTake || !char.jobs?.[id]) return null;
const info = char.jobs[id];
info.tr = st.next.n;
delete info.tq;
delete info.tn;
return { trial: st.next, cap: jobCapOf(id, info) };
}



export function repairTrialInfo(id, info) {
if (!info || typeof info !== 'object') return info;
if (!trialJob(id)) {
for (const k of ['tr', 'tq', 'tn']) delete info[k];
if (info.lv > JOB_MAX_LEVEL) info.lv = JOB_MAX_LEVEL;
return info;
}
let tr = Math.min(TRIALS.length, int(info.tr));
const lv = Math.max(1, Math.min(JOB_TOP_LEVEL, int(info.lv) || 1));
while (tr < TRIALS.length && lv > (tr ? TRIALS[tr - 1].cap : JOB_MAX_LEVEL)) tr++;
info.lv = Math.min(lv, tr ? TRIALS[tr - 1].cap : JOB_MAX_LEVEL);
if (tr) info.tr = tr;
else delete info.tr;

delete info.tq;
delete info.tn;
return info;
}


export function mergeTrialInfo(id, a = {}, t = {}) {
const out = {};
if (!trialJob(id)) return out;
const tr = Math.max(trialsCleared(id, a), trialsCleared(id, t));
if (tr) out.tr = tr;

return out;
}



export function phantomLook(id, who = null) {
const body = JOBS[id]?.body !== undefined ? JOBS[id].body : who?.look?.body === 1 ? 1 : 0;
return { body, hair: 0, hairColor: 5, skin: 0, color: 0, style: body === 1 ? 'long' : 'slick', hcol: 'white', tone: 'light' };
}
