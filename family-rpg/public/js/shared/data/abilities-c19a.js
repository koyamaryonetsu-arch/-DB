// 第6部 第2章 第1幕の 魔物・ねこそぎ・ながあめの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c18a.js と おなじ。文は docs/part6/serifu-c19a.txt の「戦いの言葉」）※ ネタバレ注意
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）
// とくべつな こうか（shared/battle-c19a.js）: c19nPick 命令「つむ」（所ごとに 1つ。spot 0 左・1 真ん中・2 右）・c19nEat 実を 食べる ／ c19aKasa 命令「かさを開く」・c19aSky 空が 移る
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m20.js）
export const PICK = ['m20n_pick0', 'm20n_pick1', 'm20n_pick2'], EAT = 'm20n_eat', PULL19 = 'm20n_pull';
export const KASA = 'm20a_kasa', SKY = { ko: 'm20a_ko', zaa: 'm20a_zaa', kami: 'm20a_kami', hare: 'm20a_hare' }; // 空が 移る（移った 先の 空ごとに 1つ。絵が ちがう だけ）
const M = { kind: 'monster', mp: 0 };
const me = (name, kana, type, desc) => ({ name, kana, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const cmd = (name, kana, effect, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect, cast: '', anim: 'charge', desc });
const own = (name, kana, mp, target, effect, cast, anim, desc, more = {}) => ({ name, kana, kind: 'monster', mp, target, ...more, effect, cast, anim, desc });
const two = (...parts) => ({ type: 'multi', parts });
const pick = (at, kana, spot) => cmd(`${at}をつむ`, `${kana}をつむ`, { type: 'c19nPick', spot }, `${at}の一つをつむ。つぼみは、みんなが少し回復。実は、次の攻撃が大きくなる。残りは、一段育つ。`);

export const C19A_ABILITIES = {
  // ── ひっつきジシ ──
  m20_js_rush: own('ひっつき突進', 'ひっつきとっしん', 6, 'enemy', { type: 'phys', mult: 1.6 }, '{a}は、実だらけの体で、ぶつかって来た！', 'smash', '実や種を付けたまま、ぶつかる。1体に大きなダメージ。'),
  m20_js_shake: own('毛をはらう', 'けをはらう', 9, 'enemies', two({ type: 'phys', mult: 0.8 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.3 }), '{a}が、体をふるった！とげの実が、飛び散った！', 'hit_all', 'とげの実を、飛び散らす。敵みんなにダメージ。素早さを下げる事がある。'),
  // ── 葉まき虫 ──
  m20_hm_wrap: own('葉をまく', 'はをまく', 8, 'allies', two({ type: 'buff', stat: 'def', mult: 1.22, dur: 28 }, { type: 'regen', base: [28, 36], thr: 70, dur: 16 }), '{a}は、葉を、もう一まい巻いた！', 'heal_dance', '葉を、もう一まい巻く。味方みんなの守りを上げ、少しずつ回復する。'),
  m20_hm_thread: own('つつの中から', 'つつのなかから', 6, 'enemy', two({ type: 'phys', mult: 1.46 }, { type: 'debuff', stat: 'agi', mult: 0.84, chance: 0.34 }), '{a}の糸が、足に、からみついた！', 'whip', '葉のつつの中から、糸を出す。1体にダメージ。素早さを下げる事がある。'),
  // ── ころがり草 ──
  m20_kg_roll: own('ひところがり', 'ひところがり', 6, 'enemy', two({ type: 'phys', mult: 1.54 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}が、ころがって来た！', 'tackle', '自分ではずみをつけて、ころがる。1体にダメージ。守りを下げる事がある。'),
  m20_kg_twig: own('かれ枝こぼし', 'かれえだこぼし', 9, 'enemies', { type: 'phys', mult: 0.9 }, '{a}から、かれ枝が、雨のように降って来た！', 'hit_all', 'かれ枝を、ばらばら落とす。敵みんなにダメージ。'),
  // ── たまりざや ──
  m20_tm_burst: own('はじけ種', 'はじけだね', 10, 'enemies', { type: 'phys', mult: 0.98 }, '{a}が、はじけた！種が、四方へ飛んだ！', 'blast2', 'さやがはじけて、種が飛ぶ。敵みんなにダメージ。'),
  m20_tm_hold: own('こらえる', 'こらえる', 4, 'self', two({ type: 'charge', mult: 1.8 }, { type: 'buff', stat: 'def', mult: 1.16, dur: 20 }), '{a}は、はじけるのを、こらえた！', 'charge', 'はじけるのを、こらえる。次の一撃の力が1.8倍になる（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。守りも上がる。'),
  // ── かさ忘れ ──
  m20_ks_rain: own('さし雨', 'さしあめ', 9, 'enemies', two({ type: 'magic', base: [136, 150], thr: 99, element: 'water' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}の中の雨が、横から、降って来た！', 'water', 'かさの中の雨が、横に降る。敵みんなに水のダメージ。力を下げる事がある。'),
  m20_ks_shut: own('すぼむ', 'すぼむ', 6, 'enemy', { type: 'phys', mult: 1.62 }, '{a}は、すぼんで、とがった！', 'slash_heavy', 'すぼんで、とがった先で突く。1体に大きなダメージ。'),
  // ── 水長ぐつ ──
  m20_ng_step: own('ふみ水', 'ふみみず', 6, 'enemy', two({ type: 'phys', mult: 0.8, hits: 2 }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}が、思い切り、足を踏み鳴らした！', 'smash', '左右の足で、順にふむ。1体を2回攻撃。力を下げる事がある。'),
  m20_ng_spill: own('あふれ水', 'あふれみず', 9, 'enemies', two({ type: 'magic', base: [134, 148], thr: 99, element: 'water' }, { type: 'debuff', stat: 'agi', mult: 0.87, chance: 0.28 }), '{a}が、かたむいた！中の水が、あふれ出した！', 'water', '中の水が、あふれ出す。敵みんなに水のダメージ。素早さを下げる事がある。'),
  // ── かげ水鳥 ──
  m20_kt_splash: own('水打ち', 'みずうち', 7, 'enemy', two({ type: 'magic', base: [238, 264], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '水の上に、羽の跡が走った！', 'dark_slash', '水面の影が、羽で打つ。1体に闇のダメージ。守りを下げる事がある。'),
  m20_kt_dive: own('もぐる影', 'もぐるかげ', 7, 'self', two({ type: 'buff', stat: 'def', mult: 1.6, dur: 12 }, { type: 'buff', stat: 'mag', mult: 1.2, dur: 24 }), '{a}の影が、水の底へ消えた！', 'dark1', '水の底へ、もぐる。少しの間、攻撃が効きにくくなり、魔力も上がる。'),
  // ── せきとめ ──
  m20_sk_store: own('水をためる', 'みずをためる', 6, 'self', two({ type: 'charge', mult: 1.8 }, { type: 'heal', base: [150, 180], thr: 99 }), '{a}の後ろに、水が、たまって行く！', 'water', '体で、水をせき止める。次の一撃の力が1.8倍になる（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）。HPも少し回復する。'),
  m20_sk_away: own('どく', 'どく', 10, 'enemies', { type: 'phys', mult: 0.96, element: 'water' }, '{a}が、横にどいた！たまった水が、流れて来た！', 'whirlpool', '横にどいて、水を流す。敵みんなに水のダメージ。'),

  // ── ねこそぎ ──
  m20n_swipe: { name: 'ひげ払い', kana: 'ひげばらい', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.52 }, cast: '{a}の太いひげが、{t}を払った！', anim: 'whip', desc: '根のひげで払う。1体にダメージ。' },
  m20n_soil: { name: '土ごと', kana: 'つちごと', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.32 }, cast: '{a}が、土ごと、持ち上げた！', anim: 'quake', desc: '土ごと持ち上げて、落とす。全員にダメージ。' },
  [PULL19]: { name: '根くらべ', kana: 'ねくらべ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.45 }, cast: '{a}のひげが、{t}を引いた！', anim: 'whip', desc: 'ひげで引き合う。1体にダメージ。引かれた人は、次の番がおそくなる。' },
  [EAT]: me('実を食べる', 'みをたべる', 'c19nEat', '育った実を、食べる。体が大きくなり、力が増す。先につまれた時は、食べられない。'),
  [PICK[0]]: pick('左', 'ひだり', 0),
  [PICK[1]]: pick('真ん中', 'まんなか', 1),
  [PICK[2]]: pick('右', 'みぎ', 2),

  // ── ながあめ ──
  m20a_drop: { name: '重い一つぶ', kana: 'おもいひとつぶ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.57, element: 'water' }, cast: '重い一つぶが、{t}の上に、落ちた！', anim: 'water', desc: '重い雨粒を、一つ落とす。1体に水のダメージ。' },
  m20a_flow: { name: '流しこむ', kana: 'ながしこむ', ...M, target: 'enemies', effect: { type: 'magic', base: [252, 278], thr: 99, element: 'water' }, cast: '{a}が、段の水を、流しこんだ！', anim: 'whirlpool', desc: '段の水を、まとめて流しこむ。全員に水のダメージ。' },
  [SKY.ko]: me('小雨', 'こさめ', 'c19aSky', '空が、小雨に移る。全員に、小さなダメージ。'),
  [SKY.zaa]: me('どしゃ降り', 'どしゃぶり', 'c19aSky', '空が、どしゃ降りに移る。全員に、大きなダメージ。開いたかさの中は、四分の一。'),
  [SKY.kami]: me('雷', 'かみなり', 'c19aSky', '空が、雷に移る。開いたかさに落ちる。だれも開いていなければ、一番高い、ながあめに落ちる。'),
  [SKY.hare]: me('晴れ間', 'はれま', 'c19aSky', '雲が、少しの間、切れる。次の空まで、攻撃がよく効く。'),
  [KASA]: cmd('かさを開く', 'かさをひらく', { type: 'c19aKasa' }, '次と、その次の空の間、かさを開く。一番弱っている一人も入る。どしゃ降りの傷は四分の一。雷は、開いたかさに落ちる。'),
};
