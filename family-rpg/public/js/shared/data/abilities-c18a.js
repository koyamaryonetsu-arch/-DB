// 第6部 第1章 第1幕の 魔物・錨鳴らし・船呑みの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c17a.js と おなじ）※ ネタバレ注意
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）
// とくべつな こうか（shared/battle-c18a.js）: c18iDrop いかりを下ろす・c18iDrag くさりをたぐる・c18iLift 引き上げる・c18iSwing 振り下ろす／
//   c18nAir 息を吸う（前ぶれ）・c18nBreath 引き寄せ・c18nHold 口を閉じる・c18nCough むせる・c18Brace 命令「ふんばる」
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m16.js）
export const DROP = 'm18i_drop', DRAG = 'm18i_drag', LIFT = 'm18i_lift', SWING = 'm18i_swing';
export const AIR = 'm18n_air', BREATH = 'm18n_breath', HOLD = 'm18n_hold', COUGH = 'm18n_cough', BRACE = 'm18n_brace';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const own = (name, kana, mp, target, effect, cast, anim, desc, more = {}) => ({ name, kana, kind: 'monster', mp, target, ...more, effect, cast, anim, desc });
const two = (...parts) => ({ type: 'multi', parts });
const SUP = { role: 'sup' };

export const C18A_ABILITIES = {
  // ── はぐれ凧 ──
  m18_tk_dive: own('糸切れの一閃', 'いときれのいっせん', 6, 'enemy', two({ type: 'phys', mult: 1.5 }, { type: 'debuff', stat: 'def', mult: 0.86, chance: 0.3 }), '{a}は空へ退き、竹の骨から、まっすぐ{t}へ落ちた！', 'slash_heavy', '高く退いてから、竹の骨で斬りこむ。1体にダメージ。守りを下げることがある。'),
  m18_tk_read: own('風待ち', 'かぜまち', 8, 'allies', two({ type: 'buff', stat: 'agi', mult: 1.2, dur: 28 }, { type: 'buff', stat: 'atk', mult: 1.12, dur: 28 }), '{a}は、糸の先で風を読んだ。体が、軽くなる。', 'heal_dance', '次の風を読んで、味方みんなの素早さと力を上げる。', SUP),
  // ── 文くらげ ──
  m18_fm_ink: own('にじむ文字', 'にじむもじ', 9, 'enemies', two({ type: 'magic', base: [128, 142], thr: 99, element: 'ice' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}の中で、手紙の字がほどけ、冷たい墨になって広がった！', 'void', '手紙からにじんだ、冷たい墨。敵みんなに氷のダメージ。力を下げることがある。'),
  m18_fm_light: own('届かなかった返事', 'とどかなかったへんじ', 8, 'allies', two({ type: 'heal', base: [152, 182], thr: 99 }, { type: 'regen', base: [30, 38], thr: 70, dur: 16 }), '{a}が、抱いていた手紙を開いた。読めない字が、淡く光る。', 'heal_dance', '出せなかった返事の光。味方みんなのHPを回復し、その後も少しずつ回復する。', SUP),
  // ── 帆まとい ──
  m18_ho_rend: own('帆裂き', 'ほさき', 6, 'enemy', two({ type: 'phys', mult: 0.8, hits: 2 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.28 }), '{a}の帆がひるがえり、見えない爪が、{t}を二度裂いた！', 'slash_heavy', '帆の陰から、見えない爪で1体を2回攻撃する。素早さを下げることがある。'),
  m18_ho_run: own('追い風の群れ', 'おいかぜのむれ', 9, 'enemies', { type: 'magic', base: [134, 148], thr: 99, element: 'wind' }, '{a}が駆けると、風が何頭にも分かれて、後に続いた！', 'wind_petal', '風が獣の形に分かれて走る。敵みんなに風のダメージ。'),
  // ── 竜骨食い ──
  m18_kl_bore: own('竜骨くだき', 'りゅうこつくだき', 7, 'enemy', two({ type: 'phys', mult: 1.56 }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.3 }), '{a}の三枚のあごが、{t}の守りの真ん中をかんだ！', 'smash', '一番固い所だけを選んでかむ。1体にダメージ。守りを下げることがある。'),
  m18_kl_coil: own('よろい巻き', 'よろいまき', 8, 'allies', { type: 'buff', stat: 'def', mult: 1.24, dur: 28 }, '{a}は長い体で、みんなの周りを巻いた。固い板が、音を立てて重なる。', 'heal_dance', '長いよろいの体で囲んで、味方みんなの守りを大きく上げる。', SUP),
  // ── さまよう船首像 ──
  m18_zo_song: own('船を呼ぶ歌', 'ふねをよぶうた', 10, 'enemies', two({ type: 'magic', base: [132, 146], thr: 99, element: 'light' }, { type: 'debuff', stat: 'mag', mult: 0.87, chance: 0.28 }), '{a}が歌い出した。低い声が、船底のように響く。', 'holy', 'もういない船を呼ぶ、低い歌。敵みんなに光のダメージ。魔力を下げることがある。'),
  m18_zo_calm: own('帰港の歌', 'きこうのうた', 9, 'allies', two({ type: 'heal', base: [140, 168], thr: 99 }, { type: 'buff', stat: 'mag', mult: 1.14, dur: 26 }), '{a}が、静かに節を変えた。だれも知らない港の、帰りの歌。', 'heal_dance', '港へ着く時の歌。味方みんなのHPを回復し、魔力を上げる。', SUP),
  // ── 姿なき船長 ──
  m18_sn_blade: own('細剣の航跡', 'さいけんのこうせき', 7, 'enemy', two({ type: 'phys', mult: 0.56, hits: 3 }, { type: 'debuff', stat: 'def', mult: 0.88, chance: 0.25 }), '{a}の細い剣が、{t}の上に、三本の線を引いた！', 'slash_heavy', '海図に線を引くように、細い剣で3回突く。1体にダメージ。守りを下げることがある。'),
  m18_sn_chart: own('海図の針路', 'かいずのしんろ', 9, 'allies', two({ type: 'buff', stat: 'atk', mult: 1.14, dur: 28 }, { type: 'buff', stat: 'mag', mult: 1.14, dur: 28 }), '{a}が、海図を広げた。筆の先が、進む方を指す。', 'heal_dance', '海図に針路を引いて、味方みんなの力と魔力を上げる。', SUP),

  // ── 錨鳴らし ──
  m18i_claw: { name: 'かぎ爪', kana: 'かぎづめ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.4 }, cast: '{a}の、いかりの爪が、{t}を引っ掛けた！', anim: 'slash_heavy', desc: 'いかりの先で引っ掛ける。1体にダメージ。' },
  m18i_chain: { name: '鎖なぎ', kana: 'くさりなぎ', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.28 }, cast: '{a}が鎖を振り回した！甲板の板が、順にはがれていく！', anim: 'whirl', desc: '長い鎖でなぎ払う。全員にダメージ。' },
  m18i_toll: { name: 'いかりの音', kana: 'いかりのおと', ...M, target: 'enemies', effect: two({ type: 'magic', base: [236, 258], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'agi', mult: 0.9, chance: 0.3 }), cast: 'いかりが鳴った。重い音が、船の底から、もう一度返って来る。', anim: 'void', desc: '船の底まで響く音。全員に闇のダメージ。素早さを下げることがある。' },
  [DROP]: me('いかりを下ろす', 'c18iDrop', 'いかりを床に打ち込む。動けない代わりに、とても固い。'),
  [DRAG]: { name: '鎖をたぐる', kana: 'くさりをたぐる', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.22 }, cast: '{a}は動かない。張った鎖だけが、うなって走った！', anim: 'whip', desc: 'いかりを下ろしたまま、鎖だけで打つ。全員にダメージ。' },
  [LIFT]: me('いかりを引き上げる', 'c18iLift', '両腕でいかりを引き上げる。胸の中が、むき出しになる。攻めるなら今。'),
  [SWING]: { name: '振り下ろすいかり', kana: 'ふりおろすいかり', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.6 }, cast: '{a}が、引き上げたいかりを、そのまま振り下ろした！', anim: 'smash', desc: 'いかりの重さを、全部落とす。全員に大きなダメージ。身を守ると半分になる。' },

  // ── 船呑み ──
  m18n_bite: { name: 'かみ合わせ', kana: 'かみあわせ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.33 }, cast: '{a}の口が、{t}のいた所で閉じた！', anim: 'smash', desc: '大きな口でかむ。口に近い人ほど、ねらわれる。' },
  m18n_mast: { name: '折れた帆柱', kana: 'おれたほばしら', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.28 }, cast: '{a}が身じろぎした。折れた帆柱が、何本も転がり落ちて来る！', anim: 'quake', desc: '船の山がくずれる。全員にダメージ。' },
  m18n_growl: { name: '腹の中の鐘', kana: 'はらのなかのかね', ...M, target: 'enemies', effect: { type: 'magic', base: [236, 258], thr: 99, element: 'dark' }, cast: '飲まれた船の鐘が、{a}の腹の底で鳴った。', anim: 'void', desc: '飲まれた船の鐘が響く。全員に闇のダメージ。' },
  [AIR]: me('吸い始める', 'c18nAir', 'まわりの風を集めている。次の番に、全員が引き寄せられる。'),
  [BREATH]: me('引き寄せ', 'c18nBreath', '息を吸う。全員が、口の方へ引き寄せられる。口の前にいる人は、飲まれる。'),
  [HOLD]: me('口を閉じる', 'c18nHold', '飲んだ物を、放そうとしない。'),
  [COUGH]: me('むせる', 'c18nCough', 'のどに物がつかえている。動けない。'),
  [BRACE]: { name: 'ふんばる', kana: 'ふんばる', kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type: 'c18Brace' }, cast: '', anim: 'charge', desc: '身を守りながら、口から一歩遠ざかる。だれでも使える。' },
};
