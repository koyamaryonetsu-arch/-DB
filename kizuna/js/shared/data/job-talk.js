






export const JOB_GREET = '星の神殿へようこそ。\nどの職業に転職しますか？';


export function jobAskText(jobName, mate = null) {
return mate ? `${mate}を${jobName}に転職させますか？` : `${jobName}に転職しますか？`;
}


export const JOB_SAY = {
magician: '「タネも仕掛けもございません！」',
kaito: '「予告状は、もうとどけたよ」',
kaito_kid: '「レディース・エーン・ジェントルメーン！」',
wizard_student: '「入学のしるしに、つえをもらった！」',
harry: '「おでこのきずが、ちくっといたんだ…」',
homeroom_3b: '「さあ、授業を始めますよ」',
alchemist: '「両手を合わせて…錬成！」',
state_alchemist: '「国のしるし、銀時計をもらった！」',
fullmetal: '「だれがチビだって！？」',
sailor_soldier: '「メイクアップ！」',
sailor_moon: '「月にかわっておしおきよ！」',

ryumajin: '「竜の紋章が、両手に…！」',
neo_queen: '「未来の都は、わたしが守ります」',

snow_queen: '「もう、かくさない。これがわたし！」',
fifth_spirit: '「だれかが、わたしをよんでいる…」',

keikyu_president: '「全線、出発進行！」',
hall_of_fame: '「ありがとう、野球！」',

plumber: '「ジャンプなら、まかせて！」',
mustache: '「おひめさまだって、走るのよ！」',
mario: '「キノコの国は、わたしが守ります」',

kishou: '「明日の天気は、晴れのち雨！」',
otenki_caster: '「全国のお天気です！」',
tenkou_tsukai: '「空よ、わたしの声を聞け！」',

cosmic_okan: '「宇宙のはてまで、見てるからね！」',
chaos_creator: '「こわして、作る。それが世界だ」',
dream_stadium: '「スタジアム行き、まもなく発車します！」',
weather_god: '「明日の天気は、わたしが決める！」',

pirate_king: '「海賊王に、おれはなった！」',
super_hero: '「雷と気、両方まとめて解き放つ！」',
sun_hokage: '「影分身も日の呼吸も、おれの忍道だ！」',
facility_ai: '「全館、最適化を開始します」',

new_kawaii: '「世界中を、かわいくしちゃう！」',
smap: '「5人そろって、SMAPです！」',
oogosho: '「ほな、今日もいっちょやりまひょか」',
five_star_chef: '「最高のひと皿を、あなたに」',

guard_god: '「仲間には、指一本ふれさせない」',
kenshin: '「光と闇、どちらもわたしの剣だ」',
poke_master: '「ポケモンマスターに、なったぞ！」',
sennen_mage: '「千年たっても、魔法は楽しい」',

gekka: '「今夜も、月下のショーの始まりです」',
nobu_dora: '「ぼく、ドラえもんです。ウフフ」',
kappa_king: '「わしが、かっぱの大王じゃ！」',
truth_gate: '「とびらの向こうに、答えがあった」',
rosetta: '「星の子たち、行きましょう」',

koan_zero: '「この国は、ぼくが守る」',
hyper_rescue: '「助けをまつ人の所へ、すぐ行くぞ！」',
top_streamer: '「登録者、1000万人突破！」',
triple_face: '「ぼくには、顔が3つある」',
hikeshi_god: '「どんな火事も、任せとけ！」',
world_streamer: '「世界のみんな、見てるー？」',

esports_king: '「世界一のコンボ、見せてあげる！」',
gold_cardman: '「楽天ゴールドカード！」',
psychicer: '「きみの心の声、聞こえるよ」',
game_god: '「セーブは、こまめにね！」',
black_cardman: '「楽天ブラックカード！」',
saiki: '「やれやれ…目立ちたくないんだが」',
};

Object.assign(JOB_SAY, {
souri: '「国の未来は、わたしに任せて！」',
kaichou: '「うむ。全部、買い取ろう」',
hatarakikata: '「定時なので、帰ります！」',
ano_kata: '「…すべては、ひみつだよ」',
});

Object.assign(JOB_SAY, {
hanyo_boy: '「へっ、おれのつめをなめるなよ！」',
tessaiga_user: '「この刀、おれにしかぬけねえ！」',
inuyasha: '「行くぜ、鉄さいが！」',
bakuryuha: '「まとめて、跳ね返してやる！」',
});

Object.assign(JOB_SAY, {
samurai_kid: '「天下一のサムライになるぞ！」',
raijin_sword: '「雷神剣よ、力をかせ！」',
yaiba: '「どの玉で切ってやろうか！」',
ryujin_samurai: '「7つの玉が、そろったぞ！」',
});

Object.assign(JOB_SAY, {
elem_teacher: '「わたしの生徒は、わたしが守る！」',
nube: '「鬼の手よ、生徒を守れ！」',
jigoku_sensei: '「先生は、絶対負けない！」',
});

Object.assign(JOB_SAY, {
fishing_doshi: '「…まだ、つれんのう」',
sennin_doshi: '「作戦は、任せておけ！」',
taikobo: '「スープー、行くぞ！」',
hoshin_gunshi: '「その手は、もう読んでおる！」',
});

Object.assign(JOB_SAY, {
musabetsu_student: '「無差別格闘流は、なんでもありだ！」',
ranma: '「水でもお湯でも、かかってこい！」',
hiryu_master: '「竜巻よ、空まで舞い上がれ！」',
});

Object.assign(JOB_SAY, {
furyo: '「けんかなら、負けねえぞ！」',
reikai_tantei: '「事件なら、任せとけ！」',
yusuke: '「まだ、終わってねえ！」',
makai_prince: '「へへっ、楽しくなってきたぜ！」',
});

Object.assign(JOB_SAY, {
enjutsushi: '「火竜よ、おれに力をかせ！」',
rekka: '「八竜、みんなまとめてかかってこい！」',
});

Object.assign(JOB_SAY, {
tabi_madoshi: '「まずは腹ごしらえ！それから冒険よ！」',
lina: '「天才美少女魔道士、ただいま参上！」',
doramata: '「ドラゴンもまたいで通るって？しつれいね！」',
});

Object.assign(JOB_SAY, {
tenkaichi_king: '「天下一は、このこぶしでつかむ！」',
chaos_gunshi: '「作戦どおり。さあ、大魔法の時間だ！」',
});



Object.assign(JOB_SAY, {
yokai_bridge: '「人も妖怪も、おれが守ってやる！」',
ryujin_kenshi: '「雷の竜、火の竜、力をかしてくれ！」',
});

import { kizunaMap } from './kizuna.js?v=9507974a6014';
Object.assign(JOB_SAY, kizunaMap('say'));

export const JOB_SAY_MASC = {
sailor_soldier: '「仮面のしんし、ただいま参上！」',
sailor_moon: '「月の光が見ているぞ！」',
neo_queen: '「地球の王として、みんなを守る」',
snow_queen: '「もう、かくさない。これがぼくだ！」',

plumber: '「さあ、行くぞ！ヤッフー！」',
mustache: '「このひげが、ぼくのじまんさ」',
mario: '「ヒアウィーゴー！」',

rosetta: '「星の世界へ、レッツゴー！」',

tabi_madoshi: '「まずは腹ごしらえ！それから冒険だ！」',
lina: '「天才魔道士、ただいま参上！」',
doramata: '「ドラゴンもまたいで通るって？しつれいだな！」',
};




export function jobDoneText(name, jobName, removed = [], jobId = null, masc = false) {
const line = jobId && ((masc && JOB_SAY_MASC[jobId]) || JOB_SAY[jobId]);
const say = line && !removed.length ? `\n${line}` : '';
const off = removed.length ? `\n（${removed.slice(0, 2).join('・')}${removed.length > 2 ? 'など' : ''}を外した）` : '';
return `${name}は${jobName}になった！${say}${off}`;
}
