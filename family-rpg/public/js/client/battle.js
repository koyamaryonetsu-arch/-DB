// たたかいの がめん（むかしの RPG ふう 1がめん）
import { c14aFront } from './battle-c14a.js';
import { drawName17 } from './battle-c17d.js';
import { el, esc, ListMenu, toast } from './ui/dom.js';
import { favApply, favFullText } from '../shared/favorites.js';
// 第120回 R10: ★お気に入りは 呪文・技の 2つの まとまり・戦いの 中の 並び替え（battle-fav.js）
import { favBattleSecs, favBattleTabs, favBattleItems, favBattleStart, favBattleHooks, favSortStart } from './battle-fav.js';
import { FAV_SORT_LABEL } from './ui/r120-css.js';
// 第131回 R131U: スマホの たてむきで 技が 8こ 見える（b-skl の しるし・開いた 時に カーソルを 見える 所へ。battle-r131.js）
import { skillListShown, skillListHidden } from './battle-r131.js';
import { ABILITIES, ELEMENT_NAMES, abilityRole } from '../shared/data/abilities.js';
// 第33回: 技の 名前は 使う 人 むけ（男の子の 美少女戦士・セーラームーンは タキシード仮面ふう）
import { abilityFor, abilityLabel } from '../shared/ability-label.js';
import { ITEMS } from '../shared/data/items.js';
import { JOBS } from '../shared/data/jobs.js';
import { jobShort } from '../shared/job-label.js';
import { MONSTERS } from '../shared/data/monsters.js';
import { dexSpecies } from '../shared/data/monsters-nushi.js';
// 第67回 B: モンスター闘技場で 家族の 色ちがいの 仲間が 敵の がわに 出る 時（まだ とうろく されていない 色ちがい）
import { ensureVariantId } from '../shared/data/variants.js';
import { mpCost, weaponOk, mahoukenOptions, comboAllowed, battleAbilityOk } from '../shared/stats.js';
import { PACE, someoneChoosing } from '../shared/battle-pace.js';
import { affinityOf, attackReach, spellSealed, SEALED_REASON, familyFight } from '../shared/battle.js';
// 合体技（2人・3人・4人）の コマンド・さそい・えんしゅつ（battle-dual.js）
import { C14D_CMD } from './battle-c14d.js';
import { C15D_RAISE } from './battle-c15d.js'; // 第154回: 骨を立てる
import { C16A_OKE } from './battle-c16a.js'; // 第156回: 湯おけ
import { C16D_CMDS } from './battle-c16d.js'; // 第158回: 雪玉を投げる・焼き石を投げる
import { C17_CMDS } from './battle-c17.js'; // 第159回: 手を上げる ほか
import { C16BC_CMDS } from './battle-c16bc.js'; // 第157回: 赤い所をたたく・となりとくっつく・毛の中にとびこむ
import { lastCmd, rememberCmd, cmdStart, lastUsed, rememberUsed, usedTab, pickStart } from './battle-cursor.js';
import { hiraSoonKeys, hiraSoonLine } from '../shared/hira-soon.js';
import { myDualOptions, dualMenu, showInvite, askingName, waitText, onDualWait, onDualWaitEnd, onDualHold, onDualAnswer, onDualBreak, dualPre, dualFx } from './battle-dual.js';
import { TACTICS, tacticsItemHtml } from '../shared/ai.js';
import { faceURL } from './field.js';
import { monsterCanvas, monsterFine, monsterBox, monsterDrawn } from './render/monsters.js';
// 第138回: こまかい 魔物（render/mon-fine-cache.js・battle-mon.js）
import { MONS, fineOf } from './render/mon-fine-cache.js';
import { monFrameAt, monPut, monWhite } from './battle-mon.js';
import { allyFxKind } from './battle-allyfx.js'; // 味方の らんの しるし
import { heavyLimit } from './frame-meter.js';
import { whiteCopy, ctxOf, makeCanvas } from './render/pixel.js';
import { skyLines } from '../shared/battle-sky.js';
import { SkyBattle } from './render/sky-battle.js';
import { battleBackground, Effects, BW, BH, BRES, glowSprite } from './render/battlefx.js';
import { playK1 } from './render/skfx-k1.js'; // 第137回 K1: 超級・伝説の ふつうの 技の 絵
import { warmBodies } from './render/skfx-m1-body.js';
import { skDef, foeDef } from './render/skfx-k2.js'; // 第137回 K2: 幻と 伝説の のこり（k2 → k1 の 順に さがす）
import { drawUnder } from './render/axfx-o12-kit.js'; // 第137回 G: 大技の 背景（敵の うしろに かく）
import { JOB2_SFX } from './render/battlefx-jobs2.js';
// 味方に かける 技の えんしゅつを 味方の 欄に（battle-partyfx.js）
import { hitWhite, BLINK_AREA } from './render/flashguard.js';
import { playPartyFx, partyPt, isPartyAnim, RELAY_GAP } from './battle-partyfx.js';
import { JOB3_SFX } from './render/battlefx-jobs3.js';
import { JOB4_SFX, sigAnim } from './render/battlefx-jobs4.js';
// 第27回に 作り直した 古い 呪文・特技の エフェクト（段階・あたる じかん・音・味方への えんしゅつ）
import { r27Anim, r27Hit, r27Sfx, playAllyR27 } from './render/battlefx-r27.js';
import { JOB5_SFX } from './render/battlefx-jobs5.js';
import { JOB6_SFX } from './render/battlefx-jobs6.js';
// 第33回の 11この 職業の 技（音・あたる じかん・みかたに 出す えんしゅつ）
import { JOB7_SFX, JOB7_HIT } from './render/battlefx-jobs7.js';
// 第40回の 伝説の 職業 2つの 技（音・あたる じかん・みかたに 出す えんしゅつ）
import { JOB8_SFX, JOB8_HIT } from './render/battlefx-jobs8.js';
// 第41回 B の 雪の女王・第5のせいれいの 技（音・あたる じかん・みかたに 出す えんしゅつ）
import { R41B_SFX, R41B_HIT } from './render/battlefx-r41b.js';
// 第41回 A の 伝説の 職業 2つの 技（京急の社長・野球界の殿堂入り）
import { R41A_SFX, R41A_HIT } from './render/battlefx-r41a.js';
// 第43回の 配管工・ひげおやじ・マリオ（ももの姫・おてんば姫・ピーチ）の 技
import { R43J_SFX, R43J_HIT } from './render/battlefx-r43j.js';
// 第66回 B班の 伝説の 職業 4つ（ニューカワイイ・SMAP・大御所・五つ星シェフ）の 技
import { R66B_SFX, R66B_HIT } from './render/battlefx-r66b.js';
// 第66回 A: 4つの 伝説の 職業の 技（render/battlefx-r66a.js。みかたに かける 技は 前から ある えんしゅつ）
import { R66A_SFX, R66A_HIT } from './render/battlefx-r66a.js';
// 第66回 C班: 伝説の職業（総理大臣・会長・働き方改革の星・あの方）の 技の 音・あたる じかん・みかたの えんしゅつ
import { R66C_SFX, R66C_HIT } from './render/battlefx-r66c.js';
// 第66回 D班の 伝説の 職業 5つの 技（render/battlefx-r66d.js。どれも 敵に あたる 技なので みかたの えんしゅつの 表は ない）
import { R66D_SFX, R66D_HIT } from './render/battlefx-r66d.js';
// 第66回 E1班の 技の 音・あたる じかん（render/battlefx-r66e1.js。みかたに 出す 物は ない）
import { R66E1_SFX, R66E1_HIT } from './render/battlefx-r66e1.js';
// 第66回 E2 の 6つの 職業の 技（render/battlefx-r66e2.js）
import { R66E2_SFX, R66E2_HIT } from './render/battlefx-r66e2.js';
// 第82回 A: 犬夜叉の 系統の 技の 音・あたる じかん（render/battlefx-r82a.js）と、ようかい化・ばくりゅうはの 画面（battle-r82a.js）
import { R82A_SFX, R82A_HIT } from './render/battlefx-r82a.js';
import { r82aPresent } from './battle-r82a.js';
// 第82回 B班: YAIBA の 系統の 技（render/battlefx-r82b.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・玉がえの メニュー（battle-r82b.js）
import { R82B_SFX, R82B_HIT } from './render/battlefx-r82b.js';
import { tamaMenu } from './battle-r82b.js';
// 第83回 B班: ぬ〜べ〜の 系統の 技（render/battlefx-r83b.js）と、おにの手・生徒を 守る の 画面（battle-r83b.js）
import { R83B_SFX, R83B_HIT } from './render/battlefx-r83b.js';
import { r83bPresent } from './battle-r83b.js';
// 第83回 A班: 封神演義の 系統の 技（render/battlefx-r83a.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・作戦を立てる メニュー（battle-r83a.js）
import { R83A_SFX, R83A_HIT } from './render/battlefx-r83a.js';
import { sakusenMenu } from './battle-r83a.js';
// 第84回 B班: らんま1/2 の 系統の 技（render/battlefx-r84b.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・水をかぶる／お湯をかぶる の メニュー（battle-r84b.js）
import { R84B_SFX, R84B_HIT } from './render/battlefx-r84b.js';
import { formMenu, r84bPresent } from './battle-r84b.js';
// 第84回 A班: 幽☆遊☆白書の 系統の 技（render/battlefx-r84a.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・れい丸の しるしと えらべない わけ（battle-r84a.js）
import { R84A_SFX, R84A_HIT, setReiShots } from './render/battlefx-r84a.js';
import { reiTag, reiBlock } from './battle-r84a.js';
// 第85回 B班: 烈火の炎の 系統の 技（render/battlefx-r85b.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・火竜をよぶ メニュー（battle-r85b.js）
import { R85B_SFX, R85B_HIT } from './render/battlefx-r85b.js';
import { ryuMenu, r85bPresent } from './battle-r85b.js';
// 第85回 A班: スレイヤーズの 系統の 技（render/battlefx-r85a.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・大砲の 呪文の うすい 行・となえた 札（battle-r85a.js）
// （第86回 B班: メインの 取りこみ〈febc506da〉で この 2行が きえて いたので もどした）
import { R85A_SFX, R85A_HIT } from './render/battlefx-r85a.js';
import { r85aRow, r85aPresent } from './battle-r85a.js';
// 第86回 B班: 幻の職業 天下一の格闘王・混とんの大軍師の 技（render/battlefx-r86b.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・れい丸が もどる・太極・ギガ・スレイブ（battle-r86b.js）
import { R86B_SFX, R86B_HIT } from './render/battlefx-r86b.js';
import { r86bPresent } from './battle-r86b.js';
// 第86回 A班: 幻の職業 2つの 技（render/battlefx-r86a.js。みかたに かける えんしゅつは PARTY_ANIMS に まぜて ある）・ためた力の 風・かばう（battle-r86a.js）
import { R86A_SFX, R86A_HIT } from './render/battlefx-r86a.js';
// 第98回: きずなの職業の 技の 当たる 時間と 音（render/kizuna-art.js）
import { KIZUNA_SFX, KIZUNA_HIT } from './render/kizuna-art.js';
// 第88回: 作品の 品を「使う」えんしゅつ（render/battlefx-r88.js）
import { R88_SFX, R88_HIT } from './render/battlefx-r88.js';
import { r86aPresent } from './battle-r86a.js';
// 第88回 M1班: 魔王の 天地魔闘の構え（render/battlefx-r88m.js。かまえの えんしゅつは PARTY_ANIMS に まぜて ある）・手刀の 反撃・火の 鳥（battle-r88m.js）
import { R88M_SFX, R88M_HIT } from './render/battlefx-r88m.js';
import { r88mPresent } from './battle-r88m.js';
// 第44回の ポケモンの 技（味方の ポケモンが 敵に・敵の ポケモンが みんなに）
import { PK_ANIMS, PK_SFX, PK_HIT } from './render/battlefx-pokemon.js';
import { DQ_ANIMS, DQ_SFX, DQ_HIT } from './render/battlefx-dqm.js';
// 第48回の 大技エンジン（ためる → はなつ。render/axfx.js）: 時間は axTiming、ダメージの 数は はなって あたった ときに
import { axTiming, axHoldMs, axIsParty, axEventAnim, axEventOpts, axEnemyPose, axDef } from './render/axfx.js';
// 第137回: 大技の うしろの 絵（敵の うしろの 背景・竜。render/axfx-back.js）
import { drawAxBack } from './render/axfx-back.js';
// 大技の 前に 見せる ひらめきの 時間（サーバーの 待ち時間と おなじ 数。shared/ax-time.js）
import { AX_HIRA_PRE_MS } from '../shared/ax-time.js';
import { enemyActKind, startEnemyAct, actPose, actColor, hitStyle, closeUp } from './render/enemyfx.js';
import { targetTag } from './ui/info.js';
// 第38回 C: バフ・デバフ・じわじわ回復の しるし（のこりの 行動の 回数）
import { fillStatusRow, drawEnemyMarks } from './battle-buffs.js';
import { chantWord } from '../shared/battle-state-r134.js';
// 第134回 B1: 何回も 当たった 時の 数の ずらし・合計（battle-hitpop.js）
import { hitPops, hitPopOffset, totalPopOffset, nextPopOffset, clearPop, hitPopGap, fitPlate } from './battle-hitpop.js';
import { leadLines } from '../shared/battle-hits.js';
import { battleSkillText, battleItemText, favHint, favKeyHint, autoKeyHint, AUTO_OFF_TAG, AUTO_OFF_TITLE, AUTO_OFF_BTN, AUTO_ON_BTN } from './ui/skillinfo.js';
// 第35回: 技えらびの タブ（効果ごと）
import { skillTabs, abilityElements, battleStartTab, otherStartTab, OTHER_PAGE_LABEL } from '../shared/skill-tabs.js';
// 第69回: 技の ならび（弱い じゅん。職業の ほせい なし）
import { sortByStdPower } from '../shared/skill-sort.js';
// 第114回 A2班: 弱点の しるし（ねらう 相手を えらぶ 時。shared/skill-identity.js）
import { wkToken, MARK_NAMES, ATK_KEY } from '../shared/skill-identity.js';
// 第115回: 技・戦うに カーソルを 合わせた 時の 弱点の しるし（敵の 絵の 下）
import { wkMarkOf, wkPreviewKey, wkPreviewMarks, drawWkTag, stageBlocks, WK_TAG_H } from './battle-wk.js';
import './ui/r69-css.js';
// 第111回 A班: 技の オン／オフ（オート×の 印・せつめいの ボタン）の CSS
import './ui/r111-css.js';
import './ui/r35-css.js';
// 第114回 A1班: 戦いの 技えらびの「お気に入り」「ほかの技」の 札
import './ui/r114-css.js';
import { bindBattlePad, battlePadMenu, TACTICS_CMD, tacticsToast } from './battle-pad.js';
import { battleWagon, battleSwapMenu, applyBattleSwap, wagonSwapFx } from './ui/wagon.js';
import { ENEMY_RATE_NAMES } from '../shared/data/difficulty.js';
import { ResultSheet } from './ui/result.js';
import { paintRare } from './ui/rarity.js';
// 第4章の しかけ（月の鏡・まぼろしの 分身・魔神のランプ・ボスの 大技）
import { ch4ItemEntries, ch4ItemPick, ch4ItemInfo, ch4Present, vanishFx, drawShade, drawBurrow, drawSkyBurrow } from './battle-ch4.js';
// 第4章 Step 7 の 砂の底の神殿と モルガナ（鏡のうつし身・水のろうの 絵・水の衣・光・大波・水の守りの歌）
import { templeSprite, templeDraw, templeStart, TEMPLE_SFX } from './battle-temple.js';
// 第5章 Step 2 の 星の番人アルゴス（見通しの目。battle-ch5.js）
import { towerDraw, TOWER_SFX } from './battle-ch5.js';
// 第5章 Step 4 の ガイアイーター（部位の え・音。battle-gaia.js）
import { battleArt, GAIA_SFX } from './battle-gaia.js';
import { formK, formOf, monState, monNames, monNext } from './battle-mon-state.js';
// 第5章 Step 5 の ノクトの影（まねた 人の 影を かさねた え。battle-nocto.js）
import { noctoSprite, NOCTO_SFX } from './battle-nocto.js';
// 第5章 Step 6・7 の ノクト（1回目）と 大地の神殿の 魔物（音・コマンド「手をのばす」。battle-earth.js）
import { EARTH_SFX, earthReachItem, earthReachPick, REACH_INFO } from './battle-earth.js';
// 第5章 Step 9 の ノクト（本気）・魔王ソリトゥス（音・コマンド「よびかける」「家族のきずな技」。battle-final.js）
import { FINAL_SFX, FINAL_HIT, FINAL_OWN_TELE, finalCmdItems, finalCmdPick } from './battle-final.js';
// 第2部 第8章 第4幕: よびかける・千年の約束・おうえん（battle-c8r.js）
import { c8rCmdItems, c8rCmdPick, C8R_SFX } from './battle-c8r.js';
// 第3部 第1章 第1幕: 星の子の光（左上）・ともしびの しるし（battle-c9a.js）
import { c9aStart, c9aStatus, C9A_SFX } from './battle-c9a.js';
// 第3部 第1章 第2幕: てらす・デデドン大王の 音（battle-c9b.js）
import { C9B_SFX } from './battle-c9b.js';
// 第3部 第1章 第3幕: ナゾカケ・ヒックリカエール2号の 音（battle-c9c.js）
import { C9C_SFX } from './battle-c9c.js';
// 第3部 第1章 第4幕: ムウ・星のうたの 音（battle-c9d.js）
import { C9D_SFX } from './battle-c9d.js';
// 第3部 第2章 第1幕: タマゴン・モルドの 音（battle-c10a.js）
import { C10A_SFX } from './battle-c10a.js';
// 第3部 第2章 第2幕: ゲッコー・シロフクロウの 音（battle-c10b.js）
import { C10B_SFX } from './battle-c10b.js';
// 第3部 第2章 第3幕: たいさ・アルゴルの 音（battle-c10c.js）
import { C10C_SFX } from './battle-c10c.js';
// 第3部 第2章 第4幕: 門の 番人・ミラーレ・音を鳴らすの 音（battle-c10d.js）
import { C10D_SFX } from './battle-c10d.js';
// 第3部 第3章 第1幕: 星座のけもの・いかり船長・時計を投げるの 音（battle-c11a.js）
import { C11A_SFX } from './battle-c11a.js';
// 第3部 第3章 第2幕: ランプの番人・月のむかえ オボロ・よびかけるの 音（battle-c11b.js）
import { C11B_SFX } from './battle-c11b.js';
// 第3部 第3章 第3幕: バラバラン3号・近衛の隊長エース・アルゴルにたのむの 音（battle-c11c.js）
import { C11C_SFX } from './battle-c11c.js';
// 第3部 第3章 第4幕: 鏡と月の使い・かがやきの女王ポラリス・手をつなぐ・八つの音の 音（battle-c11d.js）
import { C11D_SFX } from './battle-c11d.js';
// 第4部 第1章 第1幕: 魔物・ポケット団・大ダコの 音（battle-c12a.js）
import { C12A_SFX } from './battle-c12a.js';
// 第4部 第1章 第2幕: 魔物・ヌルリと ニュルリ・海の魔女ウズーラの 音（battle-c12b.js）
import { C12B_SFX } from './battle-c12b.js';
// 第4部 第1章 第3幕: 魔物・バブルボーイ・ワイダムマシンの 音（battle-c12c.js）
import { C12C_SFX } from './battle-c12c.js';
// 第4部 第1章 第4幕: 魔物・ポケットロボ・ガブリュウの 音（battle-c12d.js）
import { C12D_SFX } from './battle-c12d.js';
// 第4部 第2章 第1幕: 魔物・3きょうだい・グリンチョの 音（battle-c13a.js）
import { C13A_SFX } from './battle-c13a.js';
// 第4部 第2章 第2幕: 魔物・フランケボルト・ドラキュロンの 音・こうもりの むれに なった 本体の え（battle-c13b.js）
import { C13B_SFX, c13bBurrowArt } from './battle-c13b.js';
// 第4部 第2章 第3幕: 魔物・猿の兵たち・ウエスティアの 音（battle-c13c.js）
import { C13C_SFX } from './battle-c13c.js';
// 第4部 第2章 第4幕: 魔物・ポケット団の 道具・ほしがりの影の 音（battle-c13d.js）
import { C13D_SFX } from './battle-c13d.js';
// 第5章 Step 8 の 影の城の 魔物と 3人の まぼろし（音。battle-phantom.js）
import { PHANTOM_SFX } from './battle-phantom.js';
// 第2部 第6章 Step 1・2 の 魔物と サンドクロック・ギアドン（音・前ぶれの バナーは 自分で。battle-ch6.js）
import { CH6_SFX, CH6_OWN_TELE } from './battle-ch6.js';
// 第2部 第6章 Step 3・4 の 魔物と 星くいのよる鳥・ペンデュラの 音（battle-road.js。前ぶれの バナーは CH6_OWN_TELE に 入っている）
import { ROAD_SFX } from './battle-road.js';
// 第2部 第6章 Step 5 の 時計塔の 魔物と カリヨンの 音（battle-tokei.js）
import { TOKEI_SFX } from './battle-tokei.js';
// 第2部 第6章 Step 6 の 魔物・ゼンマイ・リオンの けいこの 音と、リオンの 人の 絵（battle-tokei6.js）
import { TOKEI6_SFX, tokei6Sprite } from './battle-tokei6.js';
// 第2部 第7章 第3幕: マレフィナが 黒い 竜に なった あとの え（battle-c7i.js）
import { c7iSprite, C7I_SFX } from './battle-c7i.js';
// 第2部 第8章 第1幕: イアゴン・ジャハールの 技の 音（battle-c8a.js）
import { C8A_SFX } from './battle-c8a.js';
// 第2部 第8章 第2幕: ペイニックと パニクル・ハデロスの 技の 音（battle-c8b.js）
import { C8B_SFX } from './battle-c8b.js';
// 第2部 第8章 第3幕: マジカメック・クッパードの 技の 音（battle-c8c.js）
import { C8C_SFX } from './battle-c8c.js';
// 第2部 第7章 第1幕 の 魔物・ウツボきょうだい・オクタリア・カリムの 音（battle-c7.js）
import { C7_SFX } from './battle-c7.js';
// 第2部 第7章 第2幕 の 魔物・ジョリーホック号・ホック船長・カイの 音（battle-c7s.js）
import { C7S_SFX } from './battle-c7s.js';
// 第105回: 戦いの 中の 会話を 1行ずつ 読む（タップ・決定で 次へ）
import { turnCame, turnUsed, turnAsk, turnSent, turnRejected, actCame, showUpd, afterShow, stuckNow } from './battle-ready.js'; // 第141回: 「番が 来た」を なくさない
import { talkBind, talkUnbind, talkSnap, talkDoneEv, talkStart, talkUpdate, talkBusy } from './battle-talk.js';

// たたかいの え の こまかさ（おもい きかいで さげたら、その あいだは さげた まま）
let battleRes = BRES;
// 第65回（第2部 第7章 第2幕から）: 細かく 描いた ボス（render/monsters.js の monsterFine）が いる 間は、がめんの こまかさを 2ばいに
//   （ふつう 3 → 6。ボスの ドットが ふつうの 魔物と おなじ くらい くっきり 見える）。おもい きかいでは まず これを やめる
const FINE_RES_MAX = 6;

const whiteCache = new WeakMap();
function white(img, color = '#ffffff') {
  if (img.mon) return monWhite(img, color);
  let m = whiteCache.get(img);
  if (!m) { m = {}; whiteCache.set(img, m); }
  if (!m[color]) m[color] = whiteCopy(img, color);
  return m[color];
}

// じゅもんが とどくまでの じかん（ダメージの かずは あたった ときに だす）
const HIT_DELAY = {
  // 第5章 Step 9（client/battle-final.js）
  ...FINAL_HIT,
  fire1: 320, fire2: 360, fire3: 400, void: 340, ice1: 260, ice2: 180, minadein: 220, slash_light: 100, strash: 300,
  holy_punch: 60, mahouken: 150, fire_wave: 120, wind2: 150, blast2: 110, dark1: 120,
  bolt1: 60, bolt2: 180, gigabreak: 250, whip: 200, shuriken: 260, dragon_beam: 380, summon: 420, meteor: 480, dark_slash: 120,
  slash_heavy: 110, slash_multi: 120, hit: 20, hit_all: 20, tackle: 140, bat_swing: 110, ball: 200, train: 180, cards: 240, hearts: 420,
  coins: 380, ice_arrow: 220, holy: 160, blizzard: 350, cross_slash: 260, rock_smash: 120,
};
Object.assign(HIT_DELAY, JOB7_HIT);
Object.assign(HIT_DELAY, JOB8_HIT);
Object.assign(HIT_DELAY, R41B_HIT);
Object.assign(HIT_DELAY, R41A_HIT);
Object.assign(HIT_DELAY, R43J_HIT);
// 第66回 B班: あたる じかん（みかたに 出す えんしゅつは battlefx-r66b.js が PARTY_ANIMS に まぜる）
Object.assign(HIT_DELAY, R66B_HIT);
Object.assign(HIT_DELAY, R66A_HIT);
Object.assign(HIT_DELAY, R66C_HIT);
Object.assign(HIT_DELAY, R66D_HIT);
Object.assign(HIT_DELAY, R66E1_HIT);
Object.assign(HIT_DELAY, R66E2_HIT);
Object.assign(HIT_DELAY, R82A_HIT);
Object.assign(HIT_DELAY, R82B_HIT);
Object.assign(HIT_DELAY, R83B_HIT);
Object.assign(HIT_DELAY, R83A_HIT);
Object.assign(HIT_DELAY, R84B_HIT);
Object.assign(HIT_DELAY, R84A_HIT);
Object.assign(HIT_DELAY, R85B_HIT);
Object.assign(HIT_DELAY, R85A_HIT);
Object.assign(HIT_DELAY, R86B_HIT);
Object.assign(HIT_DELAY, R86A_HIT);
Object.assign(HIT_DELAY, KIZUNA_HIT);
Object.assign(HIT_DELAY, R88_HIT);
Object.assign(HIT_DELAY, R88M_HIT);
Object.assign(HIT_DELAY, PK_HIT);
Object.assign(HIT_DELAY, DQ_HIT);
const SPELL_ANIMS = new Set(['fire1', 'fire2', 'fire3', 'fire_wave', 'fire_tornado', 'ice1', 'ice2', 'wind1', 'wind2', 'blast1', 'blast2', 'void', 'dark1', 'meteor']);
const ELEM_COLORS = {
  fire: ['#ff5a2a', '#ff9a3a', '#ffe07a'], ice: ['#9ae6ff', '#e6fbff', '#5ab8e8'], wind: ['#d8ffe0', '#9af0b0', '#ffffff'],
  blast: ['#ffffff', '#ffd66b', '#ff8a2a'], dark: ['#8a5ac8', '#3a2a5a', '#c8a8f0'], light: ['#ffffff', '#fff6b0', '#ffd66b'],
  bolt: ['#ffffff', '#fff6b0', '#9ad8ff'], water: ['#2f7bff', '#a8d0ff', '#e8f4ff'],
};

const ANIM_SFX = {
  fire1: 'fire', fire2: 'fire', fire3: 'fire', fire_wave: 'fire', fire_tornado: 'fire', ice1: 'ice', ice2: 'ice', wind1: 'wind', wind2: 'wind',
  blast1: 'blast', blast2: 'blast', void: 'void', dark1: 'dark', minadein: 'bolt', heal1: 'heal', heal2: 'heal', heal_dance: 'heal', revive: 'heal',
  buff: 'buff', debuff: 'debuff', sleep: 'sleep', dance: 'buff', breath: 'wind', quake: 'rumble', charge: 'buff', guard: 'buff',
  warcry: 'buff', tackle: 'hit', bite: 'hit',
  bolt1: 'bolt', bolt2: 'thunder', gigabreak: 'thunder', whip: 'hit', shuriken: 'miss', dragon_beam: 'void', summon: 'fire', meteor: 'blast', dark_slash: 'dark',
  bat_swing: 'bat', train: 'train', cards: 'miss', hearts: 'buff', coins: 'item', laugh: 'buff', ice_arrow: 'ice', holy: 'heal', blizzard: 'ice',
  heal_ring: 'heal', stage: 'buff', cross_slash: 'smash', rock_smash: 'smash', ball: 'miss',
  // 学校・公務員・アイドルの 技（render/battlefx-jobs.js）
  notes: 'sleep', odama: 'smash', pillow: 'hit', camera: 'sparkle', stamp: 'stamp', siren: 'warn', water: 'wind',
  fruits: 'debuff', fruits_big: 'blast', storm: 'wind', horn: 'warn', redtrain: 'train',
  // 第4章の ボス（render/battlefx-ch4.js）
  sandstorm: 'wind', sand_vortex: 'rumble', mirage: 'dark',
  // サイヤ人・ゴム人間・ニカ・配信者・魔王などの 技（render/battlefx-jobs2.js）
  ...JOB2_SFX,
  // おかん・社ちく・天才しせつ管理者・はかい神などの 技（render/battlefx-jobs3.js）
  ...JOB3_SFX,
  // 第26回の 職業の 看板の技（render/battlefx-jobs4.js）
  ...JOB4_SFX,
  // 第27回の 暴れんぼう将軍の 看板の技（render/battlefx-jobs5.js）
  ...JOB5_SFX,
  // 第29回の るろうに剣士の 道の 看板の技（render/battlefx-jobs6.js）
  ...JOB6_SFX,
  // 第33回の 11この 職業の 技（render/battlefx-jobs7.js）
  ...JOB7_SFX,
  // 第40回の 伝説の 職業 2つの 技（render/battlefx-jobs8.js）
  ...JOB8_SFX,
  // 第41回 B の 雪の女王・第5のせいれいの 技（render/battlefx-r41b.js）
  ...R41B_SFX,
  // 第41回 A の 伝説の 職業 2つの 技（render/battlefx-r41a.js）
  ...R41A_SFX,
  // 第43回の 配管工の 系統の 技（render/battlefx-r43j.js）
  ...R43J_SFX,
  // 第66回 B班の 伝説の 職業 4つの 技（render/battlefx-r66b.js）
  ...R66B_SFX,
  // 第66回 A の 伝説の 職業 4つの 技（render/battlefx-r66a.js）
  ...R66A_SFX,
  // 第66回 D班の 伝説の 職業の 技（render/battlefx-r66d.js）
  ...R66D_SFX,
  // 第66回 E1班の 技（render/battlefx-r66e1.js）
  ...R66E1_SFX,
  // 第44回の ポケモンの 技（render/battlefx-pokemon.js・sfx-pokemon.js）
  ...PK_SFX,
  // 第45回の ドラクエふうの 魔物の 技（render/battlefx-dqm.js・sfx-dqm.js）
  ...DQ_SFX,
  // 第4章 Step 7 の 神殿の 魔物と モルガナ（render/battlefx-temple.js）
  ...TEMPLE_SFX,
  // 第5章 Step 2 の 星の塔と 星の番人アルゴス（render/battlefx-ch5.js）
  ...TOWER_SFX,
  // 第5章 Step 3・4 の クモイ地方・古い神殿の 魔物と ガイアイーター（render/battlefx-kumoi.js）
  ...GAIA_SFX,
  // 第5章 Step 5 の 星読みの里・思い出の迷宮の 魔物と ノクトの影（client/battle-nocto.js）
  ...NOCTO_SFX,
  // 第5章 Step 6・7 の 根の島・大地の神殿の 魔物と ノクト（1回目）（client/battle-earth.js）
  ...EARTH_SFX,
  // 第5章 Step 9 の ノクト（本気）・魔王ソリトゥス・家族の きずな技（client/battle-final.js）
  ...FINAL_SFX,
  ...PHANTOM_SFX,
  ...CH6_SFX,
  ...ROAD_SFX,
  ...TOKEI_SFX,
  ...TOKEI6_SFX,
  ...C7_SFX,
  ...C7S_SFX,
  ...C7I_SFX,
  ...C8A_SFX,
  ...C8B_SFX,
  ...C8C_SFX,
  ...C8R_SFX,
  ...C9A_SFX,
  ...C9B_SFX,
  ...C9C_SFX,
  ...C9D_SFX,
  ...C10A_SFX,
  ...C10B_SFX,
  ...C10C_SFX,
  ...C10D_SFX,
  ...C11A_SFX,
  ...C11B_SFX,
  ...C11C_SFX,
  ...C11D_SFX,
  ...C12A_SFX,
  ...C12B_SFX,
  ...C12C_SFX,
  ...C12D_SFX,
  ...C13A_SFX,
  ...C13B_SFX,
  ...C13C_SFX,
  ...C13D_SFX,
};
// 第66回 C班の 技の 音（render/battlefx-r66c.js）
Object.assign(ANIM_SFX, R66C_SFX);
// 第66回 E2 の 6つの 職業の 技（render/battlefx-r66e2.js）
Object.assign(ANIM_SFX, R66E2_SFX);
// 第82回 A: 犬夜叉の 系統の 技（render/battlefx-r82a.js）
Object.assign(ANIM_SFX, R82A_SFX);
Object.assign(ANIM_SFX, R82B_SFX);
// 第83回 B班: ぬ〜べ〜の 系統の 技（render/battlefx-r83b.js）
Object.assign(ANIM_SFX, R83B_SFX);
Object.assign(ANIM_SFX, R83A_SFX);
Object.assign(ANIM_SFX, R84B_SFX);
Object.assign(ANIM_SFX, R84A_SFX);
Object.assign(ANIM_SFX, R85B_SFX);
Object.assign(ANIM_SFX, R85A_SFX);
Object.assign(ANIM_SFX, R86B_SFX);
Object.assign(ANIM_SFX, R86A_SFX);
Object.assign(ANIM_SFX, KIZUNA_SFX);
Object.assign(ANIM_SFX, R88_SFX);
Object.assign(ANIM_SFX, R88M_SFX);

// ひらめきの 電球（ドット絵ふう）
const BULB_SVG = '<svg viewBox="0 0 16 20" width="100%" height="100%" shape-rendering="crispEdges"><path fill="#fff6b0" d="M5 1h6v1h2v2h1v5h-1v2h-1v2h-1v2H5v-2H4v-2H3V9H2V4h1V2h2z"/><path fill="#ffd66b" d="M6 3h1v1H6zM4 5h1v3H4z"/><path fill="#fffbe6" d="M6 2h4v1H6z"/><path fill="#9aa0b8" d="M5 15h6v1H5zM5 17h6v1H5z"/><path fill="#6a6f88" d="M5 16h6v1H5zM6 18h4v1H6z"/></svg>';

// 第61回: リーダーの けっかの まどを まつ 長さの 上限・リーダーが とじても 少しは 見せる 長さ（ミリびょう）
export const FOLLOW_MAX_MS = 45000;
export const FOLLOW_SHOW_MS = 1200;

// 味方の 番に べつの 絵を 出す（shared の ev.fxAs）: 骨が 立った 時（第154回 大あごの王）・湯おけの 湯（第156回。水と ちがう 絵）
export const ALLY_FX_AS = new Set(['m15k_prop', 'm16n_okehot', 'm16m_hugpal']);

export class BattleScene {
  constructor(game, msg) {
    this.game = game;
    this.id = msg.snap.id;
    this.mine = msg.mine || [];
    this.readyQ = []; // コマンドを まっている じぶんの キャラ（じぶん・めいれいさせろの なかま）
    this.cur = null; // いま コマンドを えらんでいる キャラ
    this.boss = !!msg.boss;
    this.canFlee = msg.snap.canFlee;
    // 呪文が ふうじられた 場所（王家のピラミッド 2階）: 呪文の コマンドは 出すが えらべない（サーバーも ことわる）
    this.noSpells = !!msg.snap.noSpells;
    // 第87回 D班: この 戦いで もう 出した 1度だけの 合体技（ミナデイン）。合体技の 一覧で うすく（battle-dual.js）
    this.dualUsed = new Set(msg.snap.dualUsed || []);
    // 月の鏡の 光（まぼろしの 分身が いる 戦いだけ。{ cd … のこり, max }。battle-ch4.js）
    this.mirror = msg.snap.mirror ? { ...msg.snap.mirror } : null;
    // 敵の 強さ（設定の「敵の強さ」。パーティーでは リーダーの 設定）。ふつう いがいは え の 左下に しるし
    this.enemyRate = ENEMY_RATE_NAMES[msg.snap.enemyRate] ? msg.snap.enemyRate : 1;
    this.c = new Map();
    for (const c of msg.snap.combatants) {
      ensureVariantId(c.species);
      ensureVariantId(c.mon);
    }
    for (const c of msg.snap.combatants) this.c.set(c.id, { ...c, flash: 0, dead: !c.alive ? 1 : 0, lunge: 0 });
    // この たたかいで ためした 属性（'まもの|属性'）。図鑑に のっている ぶんと あわせて ねらう ときに 見せる
    this.tried = new Set();
    // 第114回 A2班: この 戦いで 当てた 技と 敵の 種類（仲間の id → しるしの あつまり。セーブには 戦いの あとで サーバーが 足す）
    this.wkLocal = new Map();
    // 戦いの 速さ（エフェクト）と 文字の 速さ（サーバーと おなじ あたい）
    this.fxSpeed = msg.snap.speed || 1;
    this.textSpeed = msg.snap.textSpeed || 1;
    // ウェイト: だれか（人）が コマンドを えらんでいる 間は ゲージが 止まる（サーバーと おなじ きまり）
    this.waitMode = !!msg.snap.wait;
    // 第105回: 会話で サーバーが 読み終わりを 待つ 戦いか（client/battle-talk.js）
    this.talkWait = !!msg.snap.talkWait;
    this.fx = new Effects();
    this.bg = battleBackground(msg.snap.bg);
    // 第143回: 背景の 天気（フィールドの 天気と 同じ。render/sky-battle.js）
    const wx = msg.snap.skyLook;
    this.skyBg = wx && wx !== 'clear' ? new SkyBattle(wx, BW, BH, this.game.field?.skyFx?.quality ?? 1) : null;
    this.queue = [];
    this.showing = null;
    this.time = 0;
    this.ended = false;
    this.lock = false;
    this.build();
    talkBind(this);
    // とちゅうから 入った・つなぎ直した 時は、もう 出て いた 会話を 見て いない（読んだ ことに する）
    if (msg.resume || msg.joined) talkSnap(this, msg.snap);
    // 水の守りの歌の しるし（battle-temple.js）
    templeStart(this, msg.snap);
    // 第3部 第1章 第1幕: 星の子の光（battle-c9a.js）
    c9aStart(this, msg.snap);
    // 第77回 C: ふつうの 戦いの 曲は 場所で かわる（第2部 battle2・強敵 battle_strong。曲が まだ なければ battle。client/audio-scene.js）
    const sa = this.game.sceneAudio;
    const f = this.game.field;
    const bgm = sa ? sa.battleTrack({ snap: msg.snap, boss: this.boss, story: !!msg.story, mapId: f?.mapId, map: f?.map }) : msg.snap.bgm || (this.boss ? 'boss' : 'battle');
    this.game.audio.play(bgm, { force: true });
    sa?.battleStart(msg.snap.skyLook);
    const names = this.enemyNames();
    if (msg.resume) this.say(['つなぎ直した！戦いの続きだ！']);
    else if (msg.joined) this.say([`${names}との戦いにかけつけた！`]);
    else this.say([msg.preemptive === 'ally' ? '魔物はまだこちらに気づいていない！' : msg.preemptive === 'enemy' ? '魔物たちがいきなりおそいかかってきた！' : `${names}が現れた！`, ...skyLines(msg.snap, this.game.lastSky)]);
    if (!msg.resume) this.game.lastSky = msg.snap.sky || null; // 第143回: 天気の 文（shared/battle-sky.js）
    // はじまった ときに もう 番が きている 自分の キャラ（つなぎ直し・かけつけ など）
    for (const id of this.mine) {
      const c = this.c.get(id);
      if (c?.ready && c.alive && !c.auto && !this.readyQ.includes(id)) this.readyQ.push(id);
    }
    if (this.readyQ.length) this.nextCommand();
  }

  enemyNames() {
    const counts = {};
    for (const c of this.c.values()) if (c.side === 'enemy') counts[c.species] = (counts[c.species] || 0) + 1;
    return Object.entries(counts).map(([sp, n]) => (n > 1 ? `${MONSTERS[sp].name}たち` : MONSTERS[sp].name)).join('と');
  }

  // じぶんの キャラ（プレイヤー）
  get primary() {
    return this.c.get(this.mine[0]);
  }

  // いま コマンドを えらんでいる キャラ（なかまの ばんなら なかま）
  get myActor() {
    return this.c.get(this.cur) || this.primary;
  }

  // つぎに コマンドを えらぶ キャラへ
  nextCommand() {
    // 第105回: 会話の 間は コマンドを 開かない（会話が 終わったら client/battle-talk.js の talkUi が もう一度 よぶ）
    if (talkBusy(this)) return;
    while (this.readyQ.length) {
      const id = this.readyQ[0];
      const a = this.c.get(id);
      const stuck = stuckNow(this, a);
      if (a && a.alive && a.ready && !a.auto && !stuck && !this.ended) {
        this.cur = id;
        this.openCommand();
        return;
      }
      this.readyQ.shift();
    }
    this.cur = null;
    if (this.menu) this.renderCmdIdle();
  }

  dropReady(id) {
    this.readyQ = this.readyQ.filter((x) => x !== id);
    if (this.cur === id) {
      this.cur = null;
      this.closeMenus();
      this.nextCommand();
      if (!this.cur) this.renderCmdIdle();
    }
  }

  // サーバーに ことわられた: もういちど えらびなおす
  onReject() {
    const id = this.lastSent;
    const a = id && this.c.get(id);
    if (a && turnRejected(this, id) && a.ready && !this.readyQ.includes(id)) this.readyQ.unshift(id);
    if (!this.cur) this.nextCommand();
  }

  // ───────────── がめんを つくる ─────────────
  build() {
    const root = document.getElementById('battle');
    root.innerHTML = '';
    root.hidden = false;
    this.root = root;
    this.statusEl = el('div', { class: 'b-status' });
    // 第31回: きずなゲージは なくなった（ミナデインは 合体技に）
    const top = el('div', { class: 'b-top' }, this.statusEl);
    this.res = battleRes;
    this.canvas = makeCanvas(BW * this.res, BH * this.res);
    this.ctx = ctxOf(this.canvas);
    this.floatEl = el('div', { class: 'b-float' });
    this.autoBtn = el('button', { class: 'btn', text: 'オート', title: 'SELECT・Mキーでも（戦いのメニュー）', onclick: () => this.toggleAuto() });
    // 第35回: SELECT・M で 戦いの メニュー（オート・作戦・合体技の よやくを やめる。battle-pad.js）
    this.unbindPad = bindBattlePad(this);
    this.speedHint = el('div');
    const tools = el('div', { class: 'b-tools' }, this.autoBtn);
    // 敵の 強さ（ハード・ベリーハード・スーパーハード）の しるし
    const foe = this.enemyRate > 1
      ? el('div', { class: `b-foe r${String(this.enemyRate).replace('.', '')}`, text: ENEMY_RATE_NAMES[this.enemyRate], title: `敵の強さ：${this.enemyRate}倍` })
      : null;
    // 第92回 第3便: 前ぶれの 間は、えらぶ 人を 待つ（サーバーの { t: 'hold' }。shared/battle-tell.js）
    this.holdEl = el('div', { class: 'b-hold', text: '選ぶまで、待っているよ' });
    this.holdEl.hidden = true;
    this.tellHold = false;
    this.stage = el('div', { class: 'b-stage' }, this.canvas, this.floatEl, tools, foe, this.holdEl);
    this.canvas.addEventListener('click', (e) => this.onCanvasClick(e));
    this.cmdEl = el('div', { class: 'win b-cmd' });
    this.msgEl = el('div', { class: 'win b-msg' });
    this.msgEl.addEventListener('click', () => this.skipMsg());
    // 技・道具の せつめいの まど（第27回: 戦いの メッセージとは 別。戦いが 進んでも 消えない・上書きされない）
    this.infoEl = el('div', { class: 'win b-info' });
    const bottom = el('div', { class: 'b-bottom' }, this.cmdEl, this.infoEl, this.msgEl);
    // 第52回: スマホ たてむきの 大きな「← もどる」（コマンドの わくの 外・左下。css の .b-backbar。もどれる 時だけ 出る）
    this.backBar = el('div', { class: 'b-backbar' }, el('button', {
      class: 'btn b-backbig',
      'aria-label': 'もどる',
      text: '← もどる',
      onclick: (e) => {
        e.stopPropagation();
        this.menu?.cancel();
      },
    }));
    root.append(top, this.stage, bottom, this.backBar);
    this.statusBoxes = new Map();
    this.renderStatus(true);
    this.renderCmdIdle();
    this.updateAutoBtn();
    this.resizeCanvas();
    this.monStart();
    // コマンドの なまえの 大きさも あわせなおす（ListMenu の fit）
    this.onResize = () => { this.resizeCanvas(); this.menu?.fitText && this.menu.fit(); };
    addEventListener('resize', this.onResize);
    // 文字（ウェブフォントの つづき）が とどいたら、コマンドの なまえの 大きさを あわせなおす
    this.onFonts = () => { this.menu?.fitText && this.menu.fit(); };
    document.fonts?.addEventListener?.('loadingdone', this.onFonts);
    // がめんの むきが かわった・もじが よみこまれた ときも あわせる
    if (window.ResizeObserver) {
      this.ro = new ResizeObserver(() => { this.resizeCanvas(); this.menu?.fitText && this.menu.fit(); });
      this.ro.observe(this.stage);
    }
  }

  // たたかいの え を できるだけ おおきく（ドットが そろうように がめんの ほんとうの ピクセルで わりきれる おおきさ）
  resizeCanvas() {
    const r = this.stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    const kmax = Math.min(r.width / BW, r.height / BH);
    let k = Math.floor(kmax * dpr) / dpr;
    // こまかい がめん（スマホ。dpr 2いじょう）で わりきると 1わり ちかく 小さく なる ときは、いっぱいに（ドットの ずれは 見えない）
    if (k < 0.5 || (dpr >= 2 && k < kmax * 0.94)) k = kmax;
    this.canvas.style.width = `${Math.round(BW * k)}px`;
    this.canvas.style.height = `${Math.round(BH * k)}px`;
    this.cssK = k;
    this.devPx = Math.round(Math.round(BW * k) * dpr) / BW; // せかいの 1ドットが 本当の 何画素か
  }

  // 馬車に もどった 人（fled・benched）と、まだ 出てきて いない 人（pending）は のぞく。まどは 場所（slot）の じゅん
  allies() { return [...this.c.values()].filter((c) => c.side === 'ally' && !c.fled && !c.benched && !c.pending).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0)); }
  enemies() { return [...this.c.values()].filter((c) => c.side === 'enemy' && !c.fled).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0)); }

  renderStatus(full = false) {
    const allies = this.allies();
    if (full || this.statusBoxes.size !== allies.length || allies.some((a) => !this.statusBoxes.has(a.id))) {
      this.statusEl.innerHTML = '';
      this.statusBoxes.clear();
      // 人数（たてむきの スマホで 5人の ときは 3人＋2人の 2だんに。CSS）
      this.statusEl.dataset.n = String(allies.length);
      for (const a of allies) {
        const box = el('div', { class: 'win b-mem' });
        box.addEventListener('click', () => this.onAllyClick(a.id));
        const name = el('span', { class: 'n', text: a.name });
        const tag = el('span', { class: 'tg' });
        // 第35回: 短い 職業名（男の子の 美少女戦士は「しんし」など。shared/job-label.js）
        const jb = el('span', { class: 'jb' });
        const lv = el('span', { class: 'lv' });
        const nm = el('div', { class: 'nm' }, el('span', { class: 'nl' }, name, tag, jb), lv);
        const gauge = (label, kind) => {
          const bar = el('div', { class: `gb ${kind}` }, el('i'));
          const num = el('span', { class: 'gn' });
          const row = el('div', { class: `grow ${kind}` }, el('span', { class: 'gl', text: label }), bar, num);
          return { row, bar: bar.firstChild, num };
        };
        const hp = gauge('HP', 'hp');
        const mp = gauge('MP', 'mp');
        const sts = el('div', { class: 'sts' });
        const atb = el('div', { class: 'atb' }, el('i'), el('b'));
        box.append(nm, hp.row, mp.row, sts, atb);
        this.statusEl.append(box);
        this.statusBoxes.set(a.id, { box, name, tag, jb, lv, hp, mp, sts, atb: atb.firstChild, atbKeep: atb.lastChild, atbBox: atb });
      }
    }
    // 家族と いっしょの ときは、人が 動かしている キャラの 名前を 黄緑に
    const multi = allies.filter((a) => a.kind === 'player').length >= 2;
    for (const a of allies) {
      const s = this.statusBoxes.get(a.id);
      if (!s) continue;
      const r = a.maxHp ? Math.max(0, a.hp) / a.maxHp : 0;
      const hpCls = !a.alive ? 'dead' : r <= 0.1 ? 'red' : r <= 0.5 ? 'orange' : '';
      s.box.classList.toggle('dead', !a.alive);
      s.box.classList.toggle('me', this.mine.includes(a.id));
      s.box.classList.toggle('ready', !!a.ready && this.mine.includes(a.id));
      s.box.classList.toggle('cur', this.cur === a.id);
      // さわると さくせんを かえられる（じぶんと じぶんの なかま）
      s.box.classList.toggle('tac', this.canTactics(a));
      s.name.className = `n ${multi && a.kind === 'player' ? 'player' : ''} ${hpCls}`;
      s.lv.textContent = `Lv${a.lv}`;
      s.jb.textContent = a.mon || a.kind === 'monster' || !JOBS[a.job] ? '' : jobShort(a.job, a);
      s.hp.row.className = `grow hp ${hpCls}`;
      s.hp.bar.style.width = `${Math.round(r * 100)}%`;
      s.hp.num.textContent = `${Math.max(0, a.hp)}/${a.maxHp}`;
      s.mp.bar.style.width = `${a.maxMp ? Math.round(Math.max(0, a.mp) / a.maxMp * 100) : 0}%`;
      s.mp.num.textContent = `${Math.max(0, a.mp)}/${a.maxMp}`;
      s.tag.textContent = a.auto && a.controller ? 'オート' : a.controller && a.kind !== 'player' ? '命令' : a.kind === 'support' ? '仲間' : a.kind === 'monster' ? '魔物' : a.kind === 'guest' ? 'ゲスト' : '';
      fillStatusRow(s.sts, a);
      c9aStatus(s, a); // 第3部 第1章 第1幕: ともしびの しるし（battle-c9a.js）
    }
  }

  updateGauges() {
    for (const a of this.allies()) {
      const s = this.statusBoxes.get(a.id);
      if (!s) continue;
      const v = a.alive ? Math.min(100, a.atb) : 0;
      s.atb.style.width = `${v}%`;
      s.atbBox.classList.toggle('full', v >= 99.9);
      // 番が 来て いる（まんたんの）ゲージの 上に、次の ゲージを 紫で かさねる
      const k = v >= 99.9 && a.alive ? a.keep || 0 : 0;
      if (s.keepW !== k) { s.keepW = k; s.atbKeep.style.width = `${k}%`; s.atbBox.classList.toggle('keep', k > 0); }
    }
  }

  // ───────────── メッセージ ─────────────
  // lead・hitAt（第138回）… はじめの lead 行の あと、のこり（ダメージ など）は 画面の 数が 出る 時（sayHit）に いっしょに 出す。hitAt … その 時間の めやす（ms）
  say(lines, dur = 1200, lead = lines.length, hitAt = 0) {
    this.msgEl.innerHTML = '';
    this.msgRest = null;
    this.msgEl.classList.remove('info');
    const els = lines.map((l) => el('div', { class: 'ln', text: l }));
    const per = Math.max(90, Math.min(260 / this.textSpeed, (dur * 0.8) / Math.max(1, lines.length)));
    // まだ 出していない 行は ばしょも とらない（まどは した ぞろえ。行が おおい ときに さいしょの 行が 上に かくれない ように）
    els.forEach((e, i) => {
      if (i) e.style.display = 'none';
      this.msgEl.append(e);
      if (i && i < lead) setTimeout(() => { e.style.display = ''; }, i * Math.min(per, hitAt > 0 ? hitAt / lead : per));
    });
    if (lead < els.length) {
      const rest = els.slice(lead);
      const step = Math.max(90, Math.min(260 / this.textSpeed, (dur * 0.8 - hitAt) / rest.length));
      const go = this.msgRest = () => {
        if (this.msgRest !== go) return;
        this.msgRest = null;
        els.slice(0, lead).forEach((e) => { e.style.display = ''; });
        rest.forEach((e, i) => (i ? setTimeout(() => { e.style.display = ''; }, i * step) : (e.style.display = '')));
      };
      setTimeout(go, hitAt + 700); // 数が 出なかった 時も 読める
    }
    while (this.msgEl.children.length > 7) this.msgEl.firstChild.remove();
  }

  // 数が 出た: のこりの 文を 出しはじめる
  sayHit() { this.msgRest?.(); }

  skipMsg() {
    for (const e of this.msgEl.children) e.style.display = '';
  }

  // えらんでいる 技・道具の せつめい（上から 見せる。長くても 1行めが かくれない）。
  // 第27回: メッセージの まど（say）とは 別の まど（.b-info）。コマンドを とじる まで（clearInfo）出た まま
  info(text) {
    if (!this.infoEl) return;
    this.infoEl.innerHTML = '';
    this.infoEl.classList.remove('hasfav', 'fav-sortinfo');
    if (!text) return this.clearInfo();
    this.infoEl.append(el('div', { class: 'ln small', text }));
    this.infoEl.scrollTop = 0;
    this.root?.classList.add('has-info');
  }

  clearInfo() {
    if (this.infoEl) this.infoEl.innerHTML = '';
    this.root?.classList.remove('has-info');
  }

  // ───────────── コマンド ─────────────
  renderCmdIdle(text) {
    this.closeMenus();
    this.clearInfo();
    this.cmdEl.innerHTML = '';
    const a = this.primary;
    if (!a) {
      this.cmdEl.append(el('div', { class: 'wait', text: '仲間が戦っている…' }));
      return;
    }
    // 合体技の よやく中: 仲間の ゲージを まっている（やめられる）・ほかの 人の 合体技に 入って まっている
    const dw = a.alive && waitText(this, a);
    if (dw) {
      this.cmdEl.append(
        el('div', { class: 'who', text: a.name }),
        el('div', { class: 'wait', text: dw }),
        // 第90回: よやくを して いない（ほかの 人の 合体技を 待つ）時に「null」の 字が 出て いた（append は null を 字に する）
        ...(a.waitDual ? [el('button', { class: 'btn dual-cancel', text: '予約をやめる', onclick: () => this.game.net.send({ t: 'battle', actor: a.id, cmd: { type: 'dualCancel' } }) })] : []),
      );
      return;
    }
    this.cmdEl.append(el('div', { class: 'who', text: a.name }), el('div', { class: 'wait', text: text || (a.alive ? (a.auto ? 'オートで戦っている' : '行動ゲージがたまるのを待っている…') : '死んでしまった…') }));
  }

  closeMenus() {
    this.root?.classList.remove('has-back');
    skillListHidden(this);
    if (this.ended) this.closeTactics();
    this.closeFavPop();
    this.menu?.blur();
    this.menu = null;
    this.targeting = null;
    this.hoverGroup = null;
    this.wkPrev = null;
  }

  // 第115回: 技・戦うに カーソルを 合わせた 時の 弱点の しるし（敵の 絵の 下。battle-wk.js）。
  //   value … カーソルの 物（'attack' か 技の id。ほかは 消す）。今の メニューの 間だけ（えらぶと 消える）
  setWkPrev(value) {
    const key = wkPreviewKey(value);
    this.wkPrev = key && this.menu ? { key, menu: this.menu, at: -Infinity, marks: null } : null;
  }

  // 今 出す しるし（Map: 敵の id → しるし）。相手を えらぶ 間は 名前の 下（pickFoe）なので 出さない
  wkPrevMarks() {
    const p = this.wkPrev;
    if (!p || p.menu !== this.menu || this.targeting || this.ended) return null;
    // 毎回 数えると おもい ので 0.25秒 ごと（たおした・当てた が かわる ため）
    if (!p.marks || this.time - p.at > 250 || this.time < p.at) {
      p.marks = wkPreviewMarks(this, p.key);
      // 絵に かさなる 画面の 札（スマホの たての 星の子の光 など）。しるしは その 上に
      p.blocks = p.marks.size ? stageBlocks(this, BW, BH) : [];
      p.at = this.time;
    }
    return p.marks;
  }

  openCommand() {
    const a = this.myActor;
    if (!a || !a.alive || this.ended) return;
    this.cur = a.id;
    this.clearInfo();
    this.renderStatus();
    this.game.audio.sfx('warn');
    // 転職した あと 今の 職業・ぶきで 使えない 技（ほかの 職業の 掛け合わせ技・剣や ムチが いる 技 など）と
    // フィールドだけの 呪文（ルーラ）は 出さない（shared/stats.js の battleAbilityOk。サーバーも おなじ きまり）。
    // MPが 足りない・呪文を ふうじられた ときは 出して えらべない だけ
    const pc = a.pc || { job: a.job, jobs: {} };
    // 第71回: 「出さない」に した 技は 出さない（サーバーの cmdOff は 同じ 名前の 技も 入っている）。
    // 第118回 R2（M4）: 「使わない 技」は 1つ（cmdOff と autoOff は いつも 同じ。作戦の「使う技を選ぶ」・呪文・技の メニュー・戦いの 中の 切りかえ）。
    //   戦いの 中で「使わない」に した 技は、今 開いて いる 一覧では 印が つくだけ（もどせる）。つぎに コマンドを 開くと 出ない
    const off = new Set(a.cmdOff || []);
    // 第69回: ならびは ダメージ・回復の 弱い じゅん（職業の ほせい なしの ふつうの 強さ。shared/skill-sort.js）。★お気に入りは その ならび
    // 第99回: cmdOnly の 技（音を鳴らす）は 一覧に 出さない（いちばん 上の コマンドから 色を えらぶ。battle-c10d.js）
    const learned = sortByStdPower((a.abilities || []).filter((id) => !off.has(id) && battleAbilityOk(pc, id, a.weaponCat) && !ABILITIES[id]?.cmdOnly && (ABILITIES[id].effect?.type !== 'mahouken' || (this.mahoukenOpts(a).length && !this.noSpells))));
    const spells = learned.filter((id) => ABILITIES[id].kind === 'spell' || ABILITIES[id].spellLike);
    const skills = learned.filter((id) => ABILITIES[id].kind === 'skill' || ABILITIES[id].kind === 'monster' || (ABILITIES[id].kind === 'combo' && !ABILITIES[id].spellLike));
    // 第120回 R10: ★お気に入りは 呪文・特技 どちらから 開いても 両方の まとまり（battle-fav.js）
    this.cmdPools = { id: a.id, spell: spells, skill: skills };
    const duals = this.myDualOptions(a);
    const items = [
      { label: '戦う', value: 'attack' },
      this.noSpells && spells.length
        ? { html: '呪文<span class="tag muted">ふうじられた</span>', value: 'spell', disabled: true }
        : { label: '呪文', value: 'spell', disabled: !spells.length },
      { label: '特技', value: 'skill', disabled: !skills.length },
      { label: '道具', value: 'item' },
      { label: '防御', value: 'defend' },
      { label: '逃げる', value: 'flee', disabled: !this.canFlee },
    ];
    // 馬車の 仲間と いれかえ（馬車が いっしょの とき。ui/wagon.js）
    const wagon = battleWagon(this);
    if (wagon) items.splice(items.length - 1, 0, { label: '入れ替え', value: 'wagon', disabled: !wagon.outs.length || !wagon.ins.some((x) => x.hp > 0) });
    items.push(TACTICS_CMD); // 第100回 U1: 作戦（戦いのメニューを 開く。番は 使わない。battle-pad.js）
    if (duals.length) items.splice(3, 0, { html: '<span class="dual-cmd">合体技</span>', value: 'dual', cls: 'k-dual' });
    // 地われ・のみこまれ の 仲間が いる 時だけ「手をのばす」（いちばん 上。battle-earth.js）
    const reach = earthReachItem(this, a);
    if (reach) items.unshift(reach);
    // ひとりの 仲間が いる 時の「よびかける」・ソリトゥスの 第3段階の「家族のきずな技」（いちばん 上。battle-final.js）
    const fin = finalCmdItems(this, a);
    if (fin.items.length) items.unshift(...fin.items);
    // 第2部 第8章 第4幕: ソリトゥスに「よびかける」・「千年の約束」・一騎うちの「おうえん」（いちばん 上。battle-c8r.js）
    const c8r = c8rCmdItems(this, a);
    if (c8r.items.length) items.unshift(...c8r.items);
    const cmdAt = items[0]?.value === C14D_CMD || items[0]?.value === C16A_OKE || C16BC_CMDS.has(items[0]?.value) || C16D_CMDS.has(items[0]?.value) || C17_CMDS.has(items[0]?.value) || items[0]?.value === C15D_RAISE ? 0 : cmdStart(items, lastCmd(a)); // 「わける」（第148回）・「骨を立てる」（第154回）・「湯おけ」（第156回）・第157回の 3つが ある 時は はじめから そこ
    this.showMenu(items, (it) => {
      rememberCmd(a, it.value);
      switch (it.value) {
        case 'attack': {
          // ムチは グループ、ブーメランは 敵全体（えらばない）
          const reach = a.reach || attackReach(a.weaponCat); // 第88回: 品の とどく 広さ（shared/battle-r88.js）
          // 第115回: 戦うも 弱点の しるし（ATK_KEY。名前の 下に）
          return this.pickFoe(reach, (t) => this.send({ type: 'attack', target: t }), reach === 'group' ? 'どのグループをねらう？' : 'だれをねらう？', { skill: ATK_KEY });
        }
        case 'spell': return this.abilityMenu(spells, 'spell');
        case 'skill': return this.abilityMenu(skills, 'skill');
        case 'dual': return this.dualMenu(this.myDualOptions(a));
        case 'item': return this.itemMenu();
        case 'defend': return this.send({ type: 'defend' });
        case 'flee': return this.send({ type: 'flee' });
        case 'wagon': return battleSwapMenu(this);
        case 'tactics': return battlePadMenu(this);
        case 'reach': return earthReachPick(this, a);
        case 'c8rcall': case 'c8rpromise': case 'c8rcheer0': case 'c8rcheer1': case 'c8rcheer2': case 'c9ashare': case 'c9bteru': case 'c9canswer': case 'c9cflip': case 'c9dsong': case 'c10dring': case 'c11apass': case 'c11bcall': case 'c11ceat': case 'c11dhold': case 'c11deight': case 'c15bvoice': case 'c15bhop': case 'c15cknock': case 'c15csing': case 'c15chit': case 'c15cparry': case 'c15dback': case 'c15draise': case 'c16aoke': case 'c16btap': case 'c16chug': case 'c16cdive': case 'c16dsnow': case 'c16dstone': case 'c17raise': case 'c17say': case 'c17call': case 'c10bring': case 'c10cmove': case 'c14dshare': return c8rCmdPick(this, a, it.value);
        default: return finalCmdPick(this, a, it.value);
      }
    }, null, this.noSpells ? `${a.name}はどうする？（ここでは呪文がふうじられている）` : `${a.name}はどうする？`, (it) => this.setWkPrev(it?.value));
    // 第119回 R7: 前に えらんだ コマンドに カーソル（キャラごと。battle-cursor.js）
    if (cmdAt >= 0 && this.menu) {
      this.menu.idx = cmdAt;
      this.menu.updateSel();
      this.restoreScroll(this.menu, null);
    }
    // 第115回: はじめの カーソル（ふつうは「戦う」）の しるしも 出す
    this.setWkPrev(this.menu?.current?.value);
    // 「手をのばす」が ある ときは せつめいも（battle-earth.js）
    if (reach) this.info(REACH_INFO);
    if (fin.info) this.info(fin.info);
    if (c8r.info) this.info(c8r.info);
    if (this.noSpells && spells.length && !this.sealNoted) {
      this.sealNoted = true;
      this.info(`${SEALED_REASON}\n特技・道具・攻撃で戦おう。`);
    }
  }

  // keep: { off } … まえに えらんだ 行が リストの 上から 何ピクセルの ところに 見えていたか（その まま の 場所に 出す）
  // tapConfirm: タップで ほかの 行を えらぶと せつめい だけ 出す（もう一度 おすと 決まる。呪文・特技・道具の 一覧）
  // pager: 第69回 スマホでは 技の 一覧の 左右の はしに ◀ ▶（見えている ひとまとまり ずつ 前・つぎへ。pagerWrap）
  showMenu(items, onSelect, onCancel, title, detailFn, start = -1, keep = null, tapConfirm = false, pager = false) {
    this.closeMenus();
    this.cmdEl.innerHTML = '';
    this.cmdEl.classList.remove('has-tabs');
    if (title) this.cmdEl.append(el('div', { class: 'who', text: title }));
    const m = new ListMenu(this.game.input, {
      items,
      sound: (x) => this.game.audio.sfx(x),
      onSelect,
      onCancel: onCancel || null,
      onMove: detailFn ? (it) => detailFn(it) : null,
      press: 130,
      start,
      fit: true,
      tapConfirm,
      // 第96回: 呪文・特技・道具の 一覧は 一覧の まど（タップ 1回め … せつめい・同じ 行を もう1回 … 使う。設定で 1回にも できる）。
      //   いちばん 上の コマンド・的を えらぶ 所は 1回で 決定
      list: tapConfirm,
      // 第106回: 右スティックの 上下で せつめいの まどを スクロール（コントローラー。dom.js の ListMenu）
      preview: () => this.infoEl,
    });
    // スクロールの 場所を もどす 前に 入れる（あとで 入れかえると スクロールが 0に もどる）
    this.cmdEl.append(pager && this.touchUi() ? this.pagerWrap(m) : m.root);
    this.menu = m;
    // もどれる メニューの ときだけ、たてむきの 大きな「← もどる」を 出す
    this.root?.classList.toggle('has-back', !!onCancel);
    if (start >= 0) this.restoreScroll(m, keep);
    m.focus();
    // さくせんの まどが ひらいている 間は、キーは そちらへ（とじたら こちらに もどる）
    if (this.tac) m.blur();
    if (start >= 0 && detailFn) detailFn(items[m.idx]);
  }

  // 第69回: 技の 一覧の 左右の はしの ◀ ▶（スマホ）。おすと 見えている ひとまとまり ずつ 前・つぎへ（十字キーの 列の はしの 左右と おなじ）。
  //   一覧が まどに 入りきる ときは 出さない。前・つぎが ない ほうは うすく（おせない）
  pagerWrap(m) {
    const wrap = el('div', { class: 'b-pagewrap' });
    const btn = (d) => el('button', {
      class: `btn b-page ${d < 0 ? 'pg-prev' : 'pg-next'}`,
      'aria-label': d < 0 ? 'まえの技' : 'つぎの技',
      text: d < 0 ? '◀' : '▶',
      onclick: (e) => {
        e.stopPropagation();
        if (this.menu === m) m.pageJump(d);
      },
    });
    const prev = btn(-1), next = btn(1);
    wrap.append(prev, m.root, next);
    const upd = () => {
      if (!wrap.isConnected) return;
      const p = m.pageInfo();
      wrap.classList.toggle('pg-on', p.scroll);
      prev.disabled = !p.prev;
      next.disabled = !p.next;
    };
    m.root.addEventListener('scroll', upd, { passive: true });
    const mv = m.onMove;
    m.onMove = (it, i) => {
      mv?.(it, i);
      upd();
    };
    m.pageWrap = wrap;
    requestAnimationFrame(upd);
    return wrap;
  }

  // えらんでいる 行が リストの 上から どこに 見えているか（ピクセル）
  selOffset(m = this.menu) {
    const li = m?.root.children[m.idx];
    return li ? li.getBoundingClientRect().top - m.root.getBoundingClientRect().top : null;
  }

  // まえに えらんだ 行を、その ときと おなじ 場所に（入りきらない ときは 見える ところまで）
  restoreScroll(m, keep) {
    const box = m.root;
    const li = box.children[m.idx];
    if (!li) return;
    if (keep && Number.isFinite(keep.off)) {
      const top = li.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      box.scrollTop = Math.max(0, top - keep.off);
    }
    const r = li.getBoundingClientRect(), br = box.getBoundingClientRect();
    if (r.top < br.top || r.bottom > br.bottom) m.scrollToSel();
  }

  // まえに えらんだ 技（キャラ・ページごと。つぎの 戦いでも おぼえておく）
  lastPick(a, page) {
    try { return JSON.parse(localStorage.getItem('kizuna_bcur') || '{}')[`${a.charId || a.id}:${page}`] || null; } catch { return null; }
  }

  // その ときの リストの 見え方（えらんだ 行が 上から 何ピクセルの ところ）。もどった ときに おなじ 場所に 出す
  lastScroll(a, page) {
    try {
      const v = JSON.parse(localStorage.getItem('kizuna_bscroll') || '{}')[`${a.charId || a.id}:${page}`];
      return v && Number.isFinite(v.off) ? v : null;
    } catch { return null; }
  }

  rememberPick(a, page, value) {
    const off = this.selOffset();
    try {
      const m = JSON.parse(localStorage.getItem('kizuna_bcur') || '{}');
      m[`${a.charId || a.id}:${page}`] = value;
      localStorage.setItem('kizuna_bcur', JSON.stringify(m));
      if (off !== null) {
        const sc = JSON.parse(localStorage.getItem('kizuna_bscroll') || '{}');
        // fav: お気に入りの まどの 行か（おなじ 技が「ぜんぶ」にも ある）
        sc[`${a.charId || a.id}:${page}`] = { off: Math.round(off), fav: !!this.menu?.current?.fav };
        localStorage.setItem('kizuna_bscroll', JSON.stringify(sc));
      }
    } catch { /* */ }
  }

  favsOf(a) {
    return this.localFavs?.get(a.id) || a.favs || [];
  }

  // お気に入りに 入れる・はずす（サーバーに おぼえてもらう）
  toggleFav(a, id) {
    // この 戦いの 中で かえた お気に入りは 手もとに おぼえる（サーバーの 前の 知らせ〈upd〉が あとから とどいても もどらない）
    const prev = this.favsOf(a).slice();
    const on = !prev.includes(id);
    // 第72回: いっぱい（FAV_MAX こ）の ときは 入れない（まえは ★に なっても サーバーが だまって すてていた。shared/favorites.js）
    // 第120回 R10: 呪文・技 それぞれ 16こ。入れる 位置は お任せの きまりで いちばん 近い 所（サーバーと 同じ favApply）
    const r = favApply(prev, id, on ? 'add' : 'remove', new Set(a.abilities || []));
    if (!r.ok) {
      if (r.full) {
        toast(favFullText(id));
        this.game.audio.sfx('buzz');
      }
      return false;
    }
    const favs = r.list;
    (this.localFavs || (this.localFavs = new Map())).set(a.id, favs);
    a.favs = favs;
    const who = String(a.charId || '').includes(':') ? String(a.charId).split(':').pop() : 'self';
    // 知らせは サーバーの 返事（menuRes）で 出る。サーバーが ことわった（いっぱい など）ときは 手もとも もとに もどす（第72回）
    this.game.menuWaiter = (m) => {
      if (m && !m.ok && this.localFavs?.get(a.id) === favs) {
        this.localFavs.set(a.id, prev);
        a.favs = prev;
      }
      return false;
    };
    this.game.net.send({ t: 'menu', action: 'favorite', who, id, op: on ? 'add' : 'remove' });
    return true;
  }

  // 第111回 A班: オートで 使わない 技（この 戦いの 中で かえた 物は 手もとに おぼえる。サーバーの 知らせが あとから とどいても もどらない）
  autoOffOf(a) {
    return this.localAutoOff?.get(a.id) || a.autoOff || [];
  }

  // 第111回 A班: 技を「オートで 使う／使わない」に 切りかえる（サーバーに おぼえて もらう。world/tactics.js の battleAutoOff）。
  //   同じ 名前の 技も いっしょ（サーバーと 同じ）。戦いの 後も のこる（キャラの autoOff。メニューの「オートで使う技を選ぶ」と 同じ）
  toggleAutoOff(a, id) {
    const ab = ABILITIES[id];
    if (!a || !ab) return false;
    const prev = this.autoOffOf(a).slice();
    const off = prev.includes(id);
    const same = (a.abilities || []).filter((x) => x === id || ABILITIES[x]?.name === ab.name);
    const next = off ? prev.filter((x) => !same.includes(x)) : [...new Set([...prev, ...same])];
    (this.localAutoOff || (this.localAutoOff = new Map())).set(a.id, next);
    a.autoOff = next;
    // 第118回 R2（M4）: 命令の 一覧（cmdOff）も 同じ（つぎに コマンドを 開くと 出ない）
    const prevCmd = a.cmdOff;
    a.cmdOff = next.slice();
    this.game.audio.sfx('cursor');
    // 知らせは サーバーの 返事（menuRes）で 出る。ことわられた ときは 手もとも もとに もどす
    this.game.menuWaiter = (m) => {
      if (m && !m.ok && this.localAutoOff?.get(a.id) === next) {
        this.localAutoOff.set(a.id, prev);
        a.autoOff = prev;
        a.cmdOff = prevCmd;
      }
      return false;
    };
    this.game.net.send({ t: 'battle', actor: a.id, autoOff: { id, op: off ? 'on' : 'off' } });
    return true;
  }

  // keep: お気に入りを かえた ときなど、いまの カーソルと 見え方の まま 出しなおす（{ value, off, tab }）
  // 第35回: 効果ごとの タブ（★お気に入り・今の職業・こうげき1体・こうげき全体・回復・強くする・弱くする・そのほか。
  // 空の タブは 出さない。shared/skill-tabs.js）。スマホは タブを タップ
  // 第69回: タブ（種類）を かえるのは L・R（キーボードの Q・E。ListMenu の onLR）。十字キーの 左右は 列の はしで
  //   見えている ひとまとまり ずつ 前・つぎへ（おなじ タブの 中。ListMenu の onSide → pageJump）。スマホは 一覧の 左右の ◀ ▶。
  //   技の ならびは 弱い じゅん（openCommand。★お気に入りは その ならび）
  // 第114回 A1班: 開くと まず「★お気に入り」（1まいめ）。ほかの 技は 2まいめ「ほかの技」（今までの タブ。お気に入りの 技も ★つき）。
  //   L・R（Q・E）は ★お気に入り → ほかの技の タブ → … → ★お気に入り と 回る。スマホは 札を タップ（docs/plan-r114-skills-kanji.md）
  abilityMenu(ids, page = 'spell', keep = null) {
    const a = this.myActor;
    // look: 技の 名前・説明を 使う 人 むけに（男の子の 美少女戦士など。shared/ability-label.js）
    // pow: 今の 魔力（呪文の ダメージの 目安。第50回 N1）
    // partyHp: 味方 みんなの 今の HP（元気玉の 目安。第72回 shared/skill-power.js の powStats）
    const partyHp = this.allies().filter((x) => x.alive).map((x) => x.hp || 0);
    const pc = { ...(a.pc || { job: a.job, jobs: this.game.me.jobs }), look: a.look, mon: a.mon, pow: a.pow, partyHp };
    const silenced = (a.status || []).includes('silence');
    // わかっている 弱点（この 戦いの 敵で、図鑑・この 戦いで ためして わかった 物だけ）
    const foes = this.enemies().filter((e) => e.alive);
    const weak = (ab) => abilityElements(ab).some((elm) => foes.some((e) => this.knownAffinity(e, elm) === 'weak'));
    const autoOff = new Set(this.autoOffOf(a));
    const favSet = new Set(this.favsOf(a));
    // 第119回 R7: もうすぐ ひらめきそうな 技（名前を 黄色の 文字に・説明に 1行。shared/hira-soon.js）
    const soon = hiraSoonKeys(a.hiraSoon);
    const row = (id, fav) => {
      const ab = abilityFor(id, a);
      const isMk = ab.effect.type === 'mahouken';
      const cost = isMk ? 0 : mpCost(pc, id);
      const noMp = !isMk && cost > a.mp;
      const sil = (silenced || this.noSpells) && spellSealed(ab);
      // 第84回 A班: れい丸が 足りない 技は うすく（battle-r84a.js）
      const noRei = !!reiBlock(a, ab);
      const el = ab.effect?.element;
      // 相手の しるし（グループ・全体・全員）
      const tt = targetTag(ab);
      // 第85回 A班: 大砲の 呪文は となえて いないと うすく・「となえてから」（battle-r85a.js）
      const r85 = r85aRow(ab, a);
      // 第111回 A班: オートで 使わない 技の 印（L2・R2・O キー・せつめいの ボタンで 切りかえ。toggleAutoOff）
      // 第118回 R2（M4）: 使わない 技（オートでも 命令でも 出ない）。一覧に 出るのは この 一覧を 開いた 後に 切りかえた 技 だけ
      const aoff = autoOff.has(id);
      return {
        html: `${!fav && favSet.has(id) ? '<span class="favmk" title="お気に入り">★</span>' : ''}${ELEMENT_NAMES[el] ? `<span class="elem e-${el}">${ELEMENT_NAMES[el]}</span>` : ''}${soon.has(id) ? `<span class="hsoon">${ab.name}</span>` : ab.name}${tt ? `<span class="tag tgt t-${ab.effect?.random ? 'random' : ab.target}">${tt}</span>` : ''}${weak(ab) ? '<span class="tag weak">弱点</span>' : ''}${ab.hirameki || ab.kind === 'combo' ? '<span class="tag hira">閃</span>' : ''}${reiTag(ab)}${r85.tag}${aoff ? `<span class="tag aoff" title="${AUTO_OFF_TITLE}">${AUTO_OFF_TAG}</span>` : ''}`,
        right: isMk ? '▶' : `${cost}`,
        value: id,
        cls: `k-${abilityRole(ab)}${fav ? ' fav' : ''}${aoff ? ' aoff' : ''}${soon.has(id) ? ' hsoon-row' : ''}`,
        fav: !!fav,
        disabled: noMp || sil || noRei || r85.off,
      };
    };
    // 第120回 R10: ★お気に入りは 呪文・技の 2つの まとまり（見出し つき。両方の コマンドで 同じ。battle-fav.js）
    const favSecs = favBattleSecs(this, a, page, ids, keep);
    const tabs = favBattleTabs(skillTabs(ids, { abs: (id) => abilityFor(id, a), job: pc.job, favs: this.favsOf(a) }), favSecs);
    // 第114回 A1班: はじめは お気に入り（ない 時は 前に 見た ほかの技の タブ）。出しなおし・相手を えらぶ 所から もどった 時は その タブ
    // 第119回 R7: 前に 技を 使った タブ・その 技から（次の 番・次の 戦いも。battle-cursor.js）
    const used = keep ? null : lastUsed(a, page);
    const tab = keep?.tab && tabs.some((t) => t.id === keep.tab) ? keep.tab : usedTab(tabs, used) || battleStartTab(tabs, this.lastTab(a, page));
    const cur = tabs.find((t) => t.id === tab) || { id: 'all', ids: [] };
    const items = cur.id === 'fav' ? favBattleItems(this, favSecs, row) : cur.ids.map((id) => row(id, false));
    // まえに えらんだ 技から はじめる（タブごと。リストの 見え方も その ときの まま）
    const key = `${page}/${cur.id}`;
    // 第120回 R10: ★で 前の 技が ない 時は 開いた ほう（呪文・技）の まとまりの 先頭（battle-fav.js）
    // 第131回 R131U: ほかの技から ★お気に入りへ もどった 時も（R10 より 前と 同じ。特技から 開いた 時は 技の 先頭）
    const last = (keep ? keep.value : this.lastPick(a, key)) ?? (cur.id === 'fav' ? favBattleStart(items, page) : null);
    const view = keep || this.lastScroll(a, key);
    // その 技が 消えた（使わない に した など）時は 前の 番号に 近い 行
    const start = pickStart(items, last, used && used.tab === cur.id ? used.idx : -1);
    const detail = (it) => {
      // 第115回: 技に カーソルを 合わせた 時、敵の 絵の 下に 弱点の しるし（一覧の 文字には 出さない。battle-wk.js）
      this.setWkPrev(it && !it.header ? it.value : null);
      if (!it || it.header) return;
      // 効果・威力の 目安・属性・相手・MP（敵が 1体・自分に かける・全体の 技でも 使う 前に 見える。ui/skillinfo.js）
      // 第61回: スマホの たてむきは みじかく（3行まで。技の 一覧を 広く）
      const compact = this.compactInfo();
      const txt0 = battleSkillText(it.value, pc, { touch: this.touchUi(), compact });
      // 第84回 A班: れい丸が 足りない わけを 先に（battle-r84a.js）
      const why = reiBlock(a, abilityFor(it.value, a));
      const txt = why ? `【${why}】${txt0}` : txt0;
      this.info(compact ? txt : favHint(txt, this.touchUi(), !!this.game.input.pad?.on));
      // 第119回 R7: もうすぐ ひらめきそう！の 1行（黄色。回数は メニューと 同じ 形。shared/hira-soon.js）
      const hs = soon.has(it.value) ? hiraSoonLine(a.hiraSoon, it.value, (k) => abilityFor(k, a)?.name) : '';
      if (hs) this.infoEl.prepend(el('div', { class: 'ln small hsoon-ln', text: hs }));
      const on = this.favsOf(a).includes(it.value);
      this.infoEl.classList.add('hasfav');
      // 右上に うかべる（文は まわりを 回りこむ。css の .b-info .favwrap）
      // 第71回: ボタンの 下に「Y：お気に入り」（キーボード・ゲームパッド）・「長おし：お気に入り」（スマホ）を 小さく 出す（わかりやすく）
      this.infoEl.prepend(el('div', { class: 'favwrap' }, el('button', {
        class: `btn favbtn ${on ? 'on' : ''}`,
        text: on ? '★お気に入り' : '☆お気に入り',
        title: on ? 'お気に入りからはずす' : 'お気に入りに入れる',
        onclick: (e) => {
          e.stopPropagation();
          const off = this.selOffset();
          this.toggleFav(a, it.value);
          this.abilityMenu(ids, page, { value: it.value, off, tab: cur.id });
        },
      }), el('div', { class: 'favkey', text: favKeyHint(this.touchUi(), on, cur.id === 'fav') }),
      // 第111回 A班: オートで 使う／使わない（タップ。コントローラーは L2・R2、キーボードは O キー）
      el('button', {
        class: `btn autobtn ${autoOff.has(it.value) ? 'off' : 'on'}`,
        text: autoOff.has(it.value) ? AUTO_OFF_BTN : AUTO_ON_BTN,
        title: autoOff.has(it.value) ? '使うにする' : '使わないにする（オートでも、自分で選ぶ時も出ない）',
        onclick: (e) => {
          e.stopPropagation();
          toggleAuto(it);
        },
      }), el('div', { class: 'favkey autokey', text: autoKeyHint(this.touchUi(), !!this.game.input.pad?.on) })));
    };
    // 第111回 A班: カーソルの 技の「オートで 使う／使わない」を 切りかえて、同じ カーソル・見え方で 出しなおす
    const toggleAuto = (it) => {
      if (!it || it.header || !this.menu) return;
      const off = this.selOffset();
      if (!this.toggleAutoOff(a, it.value)) return;
      this.abilityMenu(ids, page, { value: it.value, off, tab: cur.id });
    };
    this.showMenu(items, (it) => {
      const ab = abilityFor(it.value, a);
      this.rememberPick(a, key, it.value);
      rememberUsed(a, page, cur.id, it.value, items.indexOf(it));
      if (ab.effect.type === 'mahouken') return this.mahoukenMenu();
      // 相手を えらぶ 間も おなじ せつめい（「もう一度タップ」は もう いらない）
      this.info(battleSkillText(it.value, pc, { compact: this.compactInfo() }));
      const t = ab.target;
      const back = () => this.abilityMenu(ids, page, { value: it.value, tab: cur.id });
      // 第82回 B班: 玉がえは 玉を えらぶ（battle-r82b.js）
      if (ab.effect.type === 'tamagae') return tamaMenu(this, a, it.value, back);
      // 第83回 A班: 作戦を立てるは 作戦を えらぶ（battle-r83a.js）
      if (ab.effect.type === 'r83aSakusen') return sakusenMenu(this, a, it.value, back);
      // 第84回 B班: 水をかぶる／お湯をかぶる は すがたを えらぶ（battle-r84b.js）
      if (ab.effect.type === 'r84bForm') return formMenu(this, a, it.value, back);
      // 第85回 B班: 火竜をよぶ は 火竜を えらぶ（つづけて あいて。battle-r85b.js）
      if (ab.effect.type === 'r85bRyu') return ryuMenu(this, a, it.value, back);
      if (t === 'enemy' || t === 'group') return this.pickFoe(t, (tid) => this.send({ type: 'ability', id: it.value, target: tid }), ab.name, { skill: it.value }, back);
      if (t === 'ally' || t === 'deadAlly') return this.pickAlly((tid) => this.send({ type: 'ability', id: it.value, target: tid }), t === 'deadAlly', ab.name, back);
      return this.send({ type: 'ability', id: it.value });
    }, () => this.openCommand(), null, detail, start, view, true, true);
    // 第115回: はじめの カーソルの 技の しるし（前に えらんだ 技が ない 時。ある 時は showMenu が detail を よぶ）
    if (start < 0) this.setWkPrev(this.menu?.current?.value);
    // 十字キーの 左右: 列の はしで 見えている ひとまとまり ずつ 前・つぎへ（タブは かえない。第69回）
    this.menu.onSide = (d) => this.menu.pageJump(d);
    // タブの 札（タップで かえる）。L・R（Q・E）でも かえる（ListMenu の onLR）
    const go = (id) => {
      if (!id || id === cur.id) return;
      // 第114回 A1班: おぼえるのは ほかの技の タブ だけ（開く 時は いつも お気に入り）
      if (id !== 'fav') this.rememberTab(a, page, id);
      this.abilityMenu(ids, page, { tab: id });
    };
    const tabBtn = (t) => el('button', {
      class: `btn bt ${t.id === cur.id ? 'sel' : ''} bt-${t.id}`,
      role: 'tab',
      title: t.title,
      // ほかの技の 時は「★」だけ（札が よこに 入りきる ように。前の ★の タブと 同じ）
      text: t.id === 'fav' ? (cur.id === 'fav' ? '★お気に入り' : t.label) : t.label,
      onclick: (e) => {
        e.stopPropagation();
        this.game.audio.sfx('cursor');
        go(t.id);
      },
    });
    const others = tabs.filter((t) => t.id !== 'fav');
    if (tabs.length > 1) {
      // 「← もどる」も 札の ならびの 左に（1行 ぶん 技が 多く 見える。css の .has-tabs）
      const bar = el('div', { class: 'b-tabs', role: 'tablist' }, el('button', {
        class: 'btn bt bt-back',
        'aria-label': 'もどる',
        text: '←',
        onclick: (e) => {
          e.stopPropagation();
          this.menu?.cancel();
        },
      }), ...tabs.filter((t) => t.id === 'fav').map(tabBtn),
      // 第114回 A1班: お気に入りの 時は「ほかの技 ▶」1つ。ほかの技の 時は 見出しと 種類の タブ
      ...(cur.id === 'fav'
        ? [el('button', {
          class: 'btn bt bt-other',
          role: 'tab',
          title: `${OTHER_PAGE_LABEL}（種類ごと）`,
          text: `${OTHER_PAGE_LABEL} ▶`,
          onclick: (e) => {
            e.stopPropagation();
            this.game.audio.sfx('cursor');
            go(otherStartTab(tabs, this.lastTab(a, page)));
          },
        })]
        : [el('span', { class: 'bt-olabel', text: `${OTHER_PAGE_LABEL}：` }), ...others.map(tabBtn)]));
      this.cmdEl.insertBefore(bar, this.menu.pageWrap || this.menu.root);
      // えらんでいる 札が 見えるように（よこに スクロール）
      const sel = bar.querySelector('.sel');
      if (sel) {
        const x = sel.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft;
        bar.scrollLeft = Math.max(0, x - (bar.clientWidth - sel.offsetWidth) / 2);
      }
      this.menu.onLR = (d) => {
        const i = tabs.findIndex((t) => t.id === cur.id);
        this.game.audio.sfx('cursor');
        go(tabs[(i + d + tabs.length) % tabs.length].id);
      };
    }
    this.cmdEl.classList.toggle('has-tabs', tabs.length > 1);
    // 第111回 A班: L2・R2（コントローラー）・O キー（キーボード）… カーソルの 技の「オートで 使う／使わない」
    //   （戦いの 技えらびでは L2・R2 は ほかに 使って いない。docs/plan-r106-pad.md の 戦いの 表）
    this.menu.onWide = () => toggleAuto(this.menu?.current);
    this.menu.onToggle = (it) => toggleAuto(it);
    // 長おし・Y: お気に入りに 入れる／はずす を えらぶ 小さな まど（技は 使わない。第27回）
    this.menu.onLong = (it) => {
      if (!it || it.header) return;
      this.favPopup(a, it.value, () => {
        const off = this.selOffset();
        this.toggleFav(a, it.value);
        this.abilityMenu(ids, page, { value: it.value, off, tab: cur.id });
      }, cur.id === 'fav' ? () => favSortStart(this, a, ids, page, it.value) : null);
    };
    // 第120回 R10: ★お気に入りの「並び替え」の 札・並び替えの 間の ボタン（battle-fav.js）
    favBattleHooks(this, { a, ids, page, cur });
    // 第131回 R131U: 札・説明が 出た あとの 高さで、カーソルの 技が 見える 所へ（battle-r131.js）
    skillListShown(this, view, start);
  }

  // 第35回: まえに 見た タブ（キャラ・呪文／特技ごと。つぎの 戦いでも おぼえておく）
  lastTab(a, page) {
    try { return JSON.parse(localStorage.getItem('kizuna_btab') || '{}')[`${a.charId || a.id}:${page}`] || null; } catch { return null; }
  }

  rememberTab(a, page, tab) {
    try {
      const m = JSON.parse(localStorage.getItem('kizuna_btab') || '{}');
      m[`${a.charId || a.id}:${page}`] = tab;
      localStorage.setItem('kizuna_btab', JSON.stringify(m));
    } catch { /* */ }
  }

  // 第27回: 技を 長おし（Y）した ときの「お気に入りに入れる／はずす」の まど。toggle: 入れる・はずす を えらんだ とき
  // 第120回 R10: sort … ★お気に入りの 行では「並び替え」（えらぶと その 技を つかむ。battle-fav.js）
  // 第131回 R131U: いちばん 上は R10 より 前と 同じ「お気に入りに入れる／はずす」（Y → 決定 は 今までどおり）。「並び替え」は 2ばんめ
  favPopup(a, id, toggle, sort = null) {
    this.closeFavPop();
    const on = this.favsOf(a).includes(id);
    const back = el('div', { class: 'b-favpop-back', onclick: (e) => { e.stopPropagation(); cancel(); } });
    const menu = new ListMenu(this.game.input, {
      items: [{ label: on ? '☆お気に入りからはずす' : '★お気に入りに入れる', value: 'toggle', cls: on ? '' : 'gold' }, ...(sort ? [{ label: FAV_SORT_LABEL, value: 'sort' }] : []), { label: 'やめる', value: null }],
      sound: (x) => this.game.audio.sfx(x),
      back: null,
      onSelect: (it) => {
        close();
        if (it.value === 'sort') sort();
        else if (it.value) toggle();
        else this.menu?.focus();
      },
      onCancel: () => cancel(),
    });
    const box = el('div', { class: 'win b-favpop', role: 'dialog' }, el('div', { class: 'bf-t', text: `${abilityLabel(id, a)}${on ? '（お気に入り）' : ''}` }), menu.root);
    const close = () => {
      menu.blur();
      back.remove();
      box.remove();
      this.favPop = null;
    };
    const cancel = () => {
      close();
      this.menu?.focus();
    };
    this.favPop = { close, id };
    this.menu?.blur();
    this.root.append(back, box);
    menu.focus();
  }

  closeFavPop() {
    this.favPop?.close();
  }

  // 第61回: スマホの たてむき（技の せつめいを 3行までに みじかく）
  compactInfo() {
    return this.touchUi() && !!globalThis.matchMedia?.('(max-aspect-ratio: 1/1)').matches;
  }

  // タッチの 画面（「もう一度タップで使う」を 出す）
  touchUi() {
    return document.body.classList.contains('touch');
  }

  // 魔法剣の くみあわせ（ないときは コマンドにも 出さない）
  mahoukenOpts(a) {
    return mahoukenOptions({ ...(a.pc || this.game.me), job: a.job }, a.abilities || []);
  }

  mahoukenMenu() {
    const a = this.myActor;
    const opts = this.mahoukenOpts(a);
    const items = opts.map((o) => ({ label: o.name, right: `${o.mp}`, value: o, disabled: o.mp > a.mp || !weaponOk({ weapon: 'blade' }, a.weaponCat) }));
    if (!items.length) return toast('魔法剣にできる技がない');
    // 第119回 R7: 前に えらんだ 魔法剣に カーソル（呪文と 剣技の くみあわせ。キャラごと）
    const mkKey = (o) => `${o.spell}+${o.skill}`;
    const last = this.lastPick(a, 'mahouken');
    const start = last ? items.findIndex((x) => mkKey(x.value) === last) : -1;
    this.showMenu(items, (it) => {
      this.rememberPick(a, 'mahouken', mkKey(it.value));
      this.pickEnemy((tid) => this.send({ type: 'mahouken', spell: it.value.spell, skill: it.value.skill, target: tid }), it.value.name, ABILITIES[it.value.spell]?.effect?.element, () => this.mahoukenMenu());
    }, () => this.openCommand(), '魔法剣（呪文×剣技）', (it) => {
      if (!it) return;
      this.info(`${ABILITIES[it.value.spell].name}の力を${ABILITIES[it.value.skill].name}に宿らせる。\nMP ${it.value.mp}（剣が必要）`);
    }, start, start >= 0 ? this.lastScroll(a, 'mahouken') : null);
  }

  itemMenu() {
    const a = this.myActor;
    // 月の鏡・そうびしている 魔神のランプ・朝日のかけら（battle-ch4.js）
    const special = ch4ItemEntries(this, a);
    const bag = this.game.me.items.filter((e) => ITEMS[e.id]?.battle && !special.some((x) => x.value === e.id));
    if (!bag.length && !special.length) {
      toast('戦いで使える道具がない');
      return this.openCommand();
    }
    const bagItems = [...special, ...bag.map((e) => ({ label: ITEMS[e.id].name, right: `×${e.n}`, value: e.id }))];
    const last = a && this.lastPick(a, 'item');
    this.showMenu(bagItems, (it) => {
      if (a) this.rememberPick(a, 'item', it.value);
      if (ch4ItemPick(this, it.value)) return;
      const item = ITEMS[it.value];
      if (item.target === 'self' || item.target === 'allies') return this.send({ type: 'item', id: it.value }); // allies … 全員（ひみつのダンジョンの いやしの大すず）
      return this.pickAlly((tid) => this.send({ type: 'item', id: it.value, target: tid }), item.target === 'deadAlly', item.name, () => this.itemMenu());
    }, () => this.openCommand(), '道具', (it) => {
      if (!it) return;
      // 月の鏡など（battle-ch4.js）は その せつめい。ふつうの 道具は 相手・効果・せつめい（ui/skillinfo.js）
      this.info(ITEMS[it.value] && !special.some((x) => x.value === it.value) ? battleItemText(it.value, { touch: this.touchUi() }) : ch4ItemInfo(it.value));
    }, last ? bagItems.findIndex((x) => x.value === last) : -1, a && this.lastScroll(a, 'item'), true);
  }

  // その 敵に その 属性が どれくらい 効くか（ためした ことが なければ null）
  knownAffinity(e, element) {
    if (!e?.species || !element || element === 'phys') return null;
    const known = this.tried.has(`${e.species}|${element}`) || !!this.game.me?.bestiary?.[dexSpecies(e.species)]?.[`el_${element}`];
    if (!known) return null;
    return affinityOf(MONSTERS[e.species]?.resist?.[element] ?? 1);
  }

  // 第114回 A2班: 弱点の しるし（その 技で その 敵が どう なるか。超弱点・弱点・耐性・超耐性・無効）
  //   出す 条件: その 敵の 種類を たおした ことが あり（char.kills・この 戦いで たおした 物も）、かつ その 技を その 種類に 当てた ことが ある
  //   当てた きろくは 技を 使う 人（自分・自分の 仲間）ごと（char.wkHit ＋ この 戦いの wkLocal）。敵の 種族は 見せない
  //   第115回: 中みは battle-wk.js の wkMarkOf（戦う〈ATK_KEY〉も。テストで 見る ため）
  weakMark(e, skill) {
    return wkMarkOf(this, e, skill);
  }

  // ねらう 敵を えらぶ（ドラクエ ふう）
  //   mode 'enemy' … 1体（おなじ 種類が いれば A・B…）/ 'group' …「ゴブリン（2ひき）」の グループ / 'enemies' … えらばない（敵全体）
  //   element: 属性の 技で ねらう とき、ためした ことの ある 敵には 効きぐあいを 出す
  //     第114回 A2班: { skill } … 技で ねらう 時は 弱点の しるし（weakMark）だけ を 出す（属性の 効きぐあいは 出さない）
  //   back: もどる ボタン（えらぶ まえの メニューへ）
  pickFoe(mode, done, title = 'だれをねらう？', element = null, back = null) {
    const skill = element && typeof element === 'object' ? element.skill : null;
    if (skill) element = null;
    // 砂に もぐった 敵は ねらえない（battle-ch4.js。みんな もぐっていたら えらばずに おくる → サーバーが「もぐっている！」）
    const list = this.enemies().filter((e) => e.alive && !e.burrow);
    if (mode === 'enemies' || !list.length) return done(undefined);
    const groups = mode === 'group' ? this.foeGroups(list) : null;
    if (groups ? groups.length === 1 : list.length === 1) return done(groups ? groups[0].lead : list[0].id);
    // 効きぐあいは 名前の 下に 小さく（名前が 2行に ならないように）
    const AFF = { weak: '弱点！', resist: '効きにくい', null: '効かない', normal: 'ふつう' };
    const affTag = (e) => {
      if (skill) {
        const mk = this.weakMark(e, skill);
        return mk ? `<span class="aff-line wk-${mk}">${MARK_NAMES[mk]}</span>` : '';
      }
      const aff = element ? this.knownAffinity(e, element) : null;
      return aff ? `<span class="aff-line a-${aff}">${AFF[aff]}</span>` : element && ELEMENT_NAMES[element] ? '<span class="aff-line a-unknown">？</span>' : '';
    };
    // 反撃の構えを している 敵（物理で こうげきすると 反撃される）
    const stanceTag = (es) => (es.some((e) => e.stance === 'counter') ? '<span class="aff-line a-stance">反撃の構え</span>' : '');
    const items = groups
      ? groups.map((gp) => ({ html: `${esc(gp.name)}<span class="cnt">（${gp.members.length}ひき）</span>${affTag(gp.members[0])}${stanceTag(gp.members)}`, value: gp.lead }))
      : list.map((e) => ({ html: `${esc(e.name)}${affTag(e)}${stanceTag([e])}`, value: e.id }));
    const hover = (it) => {
      this.hover = it?.value;
      this.hoverGroup = groups ? this.c.get(it?.value)?.species || null : null;
    };
    // まえに ねらった 敵（グループなら おなじ 種類）から カーソルを はじめる（この 戦いの あいだ）
    const prev = this.c.get(this.lastFoe);
    const start = !prev ? 0 : Math.max(0, groups
      ? groups.findIndex((gp) => gp.members[0].species === prev.species)
      : Math.max(list.findIndex((e) => e.id === prev.id), list.findIndex((e) => e.species === prev.species)));
    const pick = (v) => {
      if (v != null) this.lastFoe = v;
      done(v);
    };
    this.showMenu(items, (it) => pick(it.value), back || (() => this.openCommand()), title, hover, start);
    // ねらっている あいだ（showMenu の あとで。スプライトを さわっても えらべる）
    this.targeting = { side: 'enemy', mode, done: pick };
  }

  // 1体を ねらう（むかしの よびかた）
  pickEnemy(done, title = 'だれをねらう？', element = null, back = null) {
    return this.pickFoe('enemy', done, title, element, back);
  }

  // 敵の グループ（おなじ 種類。ならびは 左から）。lead: グループの いちばん 左（これを おくる）
  foeGroups(list = this.enemies().filter((e) => e.alive && !e.burrow)) {
    const out = [];
    for (const e of list) {
      let gp = out.find((x) => x.species === e.species);
      if (!gp) out.push((gp = { species: e.species, name: MONSTERS[e.species]?.name || e.baseName || e.name, members: [], lead: e.id }));
      gp.members.push(e);
    }
    return out;
  }

  pickAlly(done, dead = false, title = 'だれに？', back = null) {
    const list = this.allies();
    this.showMenu(list.map((a) => ({ label: `${a.name}　HP${a.hp}`, value: a.id, disabled: dead ? a.alive : !a.alive })), (it) => done(it.value), back || (() => this.openCommand()), title);
    this.targeting = { side: 'ally', done, dead };
  }

  onCanvasClick(e) {
    if (!this.targeting || this.targeting.side !== 'enemy') return;
    const r = this.canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * BW, y = (e.clientY - r.top) / r.height * BH;
    for (const m of this.layout || []) {
      if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h && m.c.alive && !m.c.burrow) {
        this.game.audio.sfx('confirm');
        // グループを えらぶ ときは、さわった 魔物の グループ（いちばん 左を おくる）
        if (this.targeting.mode === 'group') {
          const gp = this.foeGroups().find((g) => g.species === m.c.species);
          return this.targeting.done(gp ? gp.lead : m.c.id);
        }
        return this.targeting.done(m.c.id);
      }
    }
  }

  onAllyClick(id) {
    // ねらう 仲間を えらんでいる とき いがいは、さくせんを かえる まど
    if (!this.targeting || this.targeting.side !== 'ally') return this.tacticsMenu(id);
    const a = this.c.get(id);
    if (!a || (this.targeting.dead ? a.alive : !a.alive)) return;
    this.game.audio.sfx('confirm');
    this.targeting.done(id);
  }

  send(cmd) {
    const a = this.myActor;
    if (!a) return;
    this.closeMenus();
    this.lastSent = a.id;
    this.readyQ = this.readyQ.filter((x) => x !== a.id);
    this.cur = null;
    turnSent(this, a.id);
    this.game.net.send({ t: 'battle', actor: a.id, cmd });
    const asking = askingName(this, cmd);
    this.renderCmdIdle(asking ? `${asking}の返事を待っている…` : 'コマンドを選んだ！');
    // めいれいさせろの なかまが まっていれば つづけて えらぶ
    this.nextCommand();
  }

  // オート: じぶんと「めいれいさせろ」の なかま みんな
  toggleAuto() {
    const a = this.primary;
    if (!a) return;
    const on = !a.auto;
    for (const id of this.mine) this.game.net.send({ t: 'battle', actor: id, auto: on });
  }

  updateAutoBtn() {
    const a = this.primary;
    this.autoBtn.classList.toggle('on', !!a?.auto);
    this.autoBtn.textContent = a?.auto ? 'オート中' : 'オート';
    this.autoBtn.hidden = !a;
  }

  // ───────────── サーバーからの できごと ─────────────
  onEvents(evs) {
    for (const ev of evs) {
      // 第87回 D班: 1度だけの 合体技が 出た（えんしゅつを またずに、すぐ 一覧を うすく）
      if (ev.dual?.once) this.dualUsed.add(ev.dual.id);
      switch (ev.t) {
        case 'g':
          for (const [id, v] of Object.entries(ev.g)) {
            const c = this.c.get(id);
            if (c) c.atb = v;
          }
          // 第135回 F5: 選んで いる 間に たまった 次の ゲージ（shared/battle-pace.js の keepGauge）
          for (const c of this.c.values()) c.keep = ev.k?.[c.id] || 0;
          this.actLeft = 0; // 第135回 F5: サーバーの ゲージが 動いて いる
          break;
        // 第92回 第3便: 前ぶれの 間は、えらぶ 人を 待つ（敵の ゲージが 止まる。shared/battle-tell.js）
        case 'hold':
          this.tellHold = !!ev.on;
          this.tellHoldAll = !!ev.all;
          if (this.holdEl) this.holdEl.hidden = !this.tellHold;
          break;
        case 'ready': {
          const c = this.c.get(ev.id);
          turnCame(this, ev.id);
          if (c) { c.ready = true; c.atb = 100; c.waitDual = null; c.dualHold = false; }
          if (this.mine.includes(ev.id)) {
            if (!this.readyQ.includes(ev.id)) this.readyQ.push(ev.id);
            if (!this.cur) this.nextCommand();
          }
          this.renderStatus();
          break;
        }
        case 'queued': {
          const c = this.c.get(ev.id);
          turnUsed(this, ev.id, true);
          if (c) { c.ready = false; c.queued = true; c.waitDual = null; c.dualHold = false; }
          if (this.mine.includes(ev.id)) this.dropReady(ev.id);
          this.renderStatus();
          break;
        }
        case 'auto': {
          const c = this.c.get(ev.id);
          if (c) c.auto = ev.auto;
          if (this.mine.includes(ev.id)) {
            this.updateAutoBtn();
            if (ev.auto) this.dropReady(ev.id);
            if (ev.auto && !this.cur) this.renderCmdIdle();
          }
          this.renderStatus();
          break;
        }
        case 'act':
        case 'msg':
          // 馬車との いれかえは すぐ まどに（メッセージは じゅんばんに）
          if (ev.swap) applyBattleSwap(this, ev);
          actCame(this, ev);
          this.queue.push(ev);
          // 第135回 F5: サーバーの 間（ev.dur）が おわるまで ゲージを うごかさない（先に うごくと、つぎの しるしで もどって 見える）
          this.actLeft = ev.dur || 0;
          break;
        case 'dualInvite': {
          if (this.mine.includes(ev.to)) this.showInvite(ev);
          if (this.mine.includes(ev.from)) {
            const c = this.c.get(ev.from);
            if (c) { c.waitDual = null; c.ready = true; }
            turnCame(this, ev.from);
            turnAsk(this, ev.from, true);
            if (!this.cur) this.renderCmdIdle(`${ev.toName}の返事を待っている…`);
          }
          break;
        }
        case 'dualWait': {
          turnUsed(this, ev.id);
          onDualWait(this, ev);
          this.queue.push({ t: 'msg', lines: ev.lines || [], dur: 900 });
          if (this.mine.includes(ev.id)) {
            this.dropReady(ev.id);
            if (!this.cur) this.renderCmdIdle();
          }
          this.renderStatus();
          break;
        }
        case 'dualWaitEnd': {
          onDualWaitEnd(this, ev);
          if (ev.lines?.length && this.mine.includes(ev.id)) toast(ev.lines[0]);
          if (this.mine.includes(ev.id) && !this.cur) this.renderCmdIdle();
          this.renderStatus();
          break;
        }
        case 'dualAnswer':
          if (!ev.ok) turnAsk(this, ev.from, false);
          onDualAnswer(this, ev);
          break;
        case 'dualHold':
          turnUsed(this, ev.id);
          onDualHold(this, ev);
          break;
        case 'tactics':
          this.onTactics(ev);
          break;
        // 第111回 A班: 技の「オートで 使う／使わない」が かわった（world/tactics.js の battleAutoOff）
        // 第118回 R2（M4）: 命令の 一覧（cmdOff）も 同じ 中み
        case 'autoOff': {
          const c = this.c.get(ev.id);
          if (c) {
            c.autoOff = ev.autoOff || [];
            c.cmdOff = c.autoOff.slice();
          }
          (this.localAutoOff || (this.localAutoOff = new Map())).set(ev.id, ev.autoOff || []);
          break;
        }
        case 'end':
          this.endPending = ev.outcome;
          break;
        // 第105回: みんな 会話を 読み終わった（client/battle-talk.js）
        case 'talkDone':
          talkDoneEv(this, ev);
          break;
        default:
      }
    }
  }

  present(ev) {
    // 第48回の 大技: ためる → はなつ ので、名前の ふだと つぎの 行動を あたる まで まつ（え だけ。たたかいの 中みは かわらない）
    ev.axAnim = axEventAnim(ev);
    // 技ごとの ちがい（男の子の 版・合体技）・2回目（ため 半分）・的の かずは サーバーと おなじ（axEventOpts）
    ev.axOpts = ev.axAnim ? axEventOpts(ev) : null;
    ev.axHold = ev.axAnim ? axHoldMs(ev.axAnim, { tempo: this.fxTempo(), ...ev.axOpts, targets: ev.axOpts.n, crit: (ev.results || []).some((r) => r.crit) }) : 0;
    if (ev.t === 'act') { this.hush(); this.prevAx = !!ev.axAnim; this.plate(ev); }
    // 合体技を 使ったら、自分の キャラは 効果が わかる（サーバーでも おぼえる）
    if (ev.dual?.id && (ev.dual.m || [ev.dual.a, ev.dual.b]).some((id) => this.mine.includes(id))) {
      const me = this.game.me;
      if (me) me.dualSeen = { ...(me.dualSeen || {}), [ev.dual.id]: 1 };
    }
    // 合体技・ひらめきは さきに 大きく 見せてから
    const pre = ev.dual ? dualPre(ev, this.fxSpeed) : (ev.hirameki ? AX_HIRA_PRE_MS : 0) / this.fxSpeed;
    if (pre) {
      this.say((ev.lines || []).slice(0, Math.max(1, Math.min(ev.dual ? 2 : 1, leadLines(ev.lines, ev.dual?.name || ev.name)))), 500);
      if (ev.dual) this.dualFx(ev);
      else this.hiramekiFx(ev);
      if (ev.axHold) ev.axHold += pre;
      setTimeout(() => { if (!this.destroyed) this.presentBody(ev, pre); }, pre);
      return;
    }
    this.presentBody(ev);
    // 第105回: 会話は 1行ずつ（タップ・決定で 次へ。オートの 時は 読める 速さで）
    if (this.isTalk(ev)) talkStart(this, ev);
  }

  // 第105回: 会話を 読んで いる・ほかの 人を 待って いる（コマンドを 出さない。game.js の watchBattle も 見る）
  talkBusy() {
    return talkBusy(this);
  }

  // 第105回: 1行ずつ 読む 会話か（サーバーが 待つ 戦いだけ。待たない 戦いは 今までどおり 時間で 流れる）
  isTalk(ev) {
    return !!ev?.talk && this.talkWait;
  }

  presentBody(ev, pre = 0) {
    const g = this.game;
    const wasTele = !!this.c.get(ev.id)?.telegraph;
    // 第48回の 大技: ためて いる 間は 味方の HPの 数を まえの まま（あたった ときに かわる。たおれた 人は すぐ）
    const axHp = ev.axAnim ? new Map() : null;
    const axHit = new Set(ev.axAnim ? (ev.results || []).filter((r) => r.dmg > 0 || r.heal > 0).map((r) => r.id) : []);
    for (const u of ev.upd || []) {
      const c = this.c.get(u.id);
      if (c) {
        const was = c.alive;
        const oldHp = c.hp;
        showUpd(this, c, u, ev);
        if (axHp && c.side === 'ally' && c.alive && axHit.has(c.id) && Number.isFinite(oldHp) && c.hp !== oldHp) { axHp.set(c.id, [oldHp, c.hp]); c.hp = oldHp; }
        // 生き返った 敵（ミイラの王アンクの よみがえりの呪文）: もう一度 すがたを あらわす
        if (c.side === 'enemy' && c.alive && !was) { c.dead = 0; c.appear = 1; c.vanished = false; }
      } else this.c.set(u.id, { ...u, flash: 0, dead: 0, lunge: 0 });
    }
    for (const j of ev.joined || []) if (!this.c.has(j.id)) this.c.set(j.id, { ...j, flash: 0, dead: 0, lunge: 0, appear: 1 });
    // 文は さいごに（当たる 時間 hitDelay が わかってから。下の saying）
    // 行動の はじめの じわじわ回復（第38回 C）: 回復した 人に みどりの 数
    for (const r of ev.regenHeal || []) {
      const t = this.c.get(r.id);
      if (!t) continue;
      this.floatNum(t, `+${r.heal}`, 'heal');
      if (t.side === 'ally') this.glowStatus(t.id, '#8ff0a8');
    }
    // 第72回: 元気玉で HPを 出した 人（小さい 水色の 数・まどが 光る。shared/battle-genki.js）
    for (const r of ev.genki || []) {
      const t = this.c.get(r.id);
      if (!t) continue;
      this.floatNum(t, `-${r.hp}`, 'genki');
      if (t.side === 'ally') this.glowStatus(t.id, '#a8e4ff');
    }
    const actor = this.c.get(ev.id);
    const fx = ev.fx || {};
    // 反撃の構え: やりかえされた 味方の ダメージは、こうげきが あたった あとで 見せる
    const counterIds = new Set((ev.counter || []).map((k) => k.target));
    const counterRes = counterIds.size ? (ev.results || []).filter((r) => counterIds.has(r.id)) : [];
    if (counterIds.size) ev.results = (ev.results || []).filter((r) => !counterIds.has(r.id));
    if (actor && this.mine.includes(actor.id) && !this.cur) this.renderCmdIdle();
    // エフェクト
    const targets = (fx.targets || []).map((id) => this.c.get(id)).filter(Boolean);
    const enemyPts = targets.filter((t) => t.side === 'enemy').map((t) => this.center(t)).filter(Boolean);
    const anim = ev.axAnim || sigAnim(ev.ability) || r27Anim(ev.ability) || fx.anim || (fx.type === 'attack' ? (fx.side === 'ally' ? (fx.weapon === 'claw' || fx.weapon === 'none' ? 'punch' : 'slash_heavy') : 'hit') : null);
    const crit = (ev.results || []).some((r) => r.crit);
    const fromAlly = fx.side === 'ally';
    const ab = ev.ability ? ABILITIES[ev.ability] : null;
    const tempo = this.fxTempo();
    const allyTargets = targets.filter((t) => t.side === 'ally');
    // 第137回 K1: 超級・伝説の ふつうの 技の 絵（味方が 使った 時だけ。音は 前の まま。render/skfx-k1.js）
    const k1 = ev.t === 'act' && (fx.type === 'ability' ? fromAlly : fx.type === 'stance' && actor?.side === 'ally') && !ev.axAnim ? skDef(ALLY_FX_AS.has(ev.fxAs) ? ev.fxAs : ev.ability, ev.sub) : null;
    let k1T = null;
    // 第139回 M1: 幻の主（敵）の 自分だけの 技も 同じ 絵で。的は 味方の いる 下の はし・自分に かける 技は その 体（render/skfx-m3.js）
    // （第146回: ガリガンに しかられた 時は、味方の 番でも ガリガンの 絵。shared/battle-c14b.js の scoldBlock）
    const foeA = ev.c14bScold ? this.c.get(ev.c14bScold.id) : actor;
    const foeK = !k1 && ev.t === 'act' && foeA?.side === 'enemy' && (ev.ability || ev.c14bScold) && !ev.axAnim ? foeDef(ev.fxAs || ev.ability, !!MONSTERS[foeA.species]?.nushi) : null;
    const foeAt = foeK && this.center(foeA);
    if (foeAt) {
      const per = new Map(), hurt = allyTargets.length > 0;
      for (const r of ev.results || []) per.set(r.id, (per.get(r.id) || 0) + 1);
      k1T = playK1(this.fx, foeK, {
        foe: true, user: foeA.species.replace(/_w$/, ''), from: foeAt, foes: hurt ? allyTargets.map((t) => partyPt(this, t)) : [], allies: hurt ? [] : [foeAt], crit,
        pops: Math.max(1, ...per.values()), dmg: hurt, dur: ev.dur, tempo,
      });
    }
    if (k1) {
      const per = new Map();
      for (const r of ev.results || []) if (r.dmg > 0 || r.miss || r.dmg === 0) per.set(r.id, (per.get(r.id) || 0) + 1);
      k1T = playK1(this.fx, k1, {
        me: actor?.side === 'ally' && !actor.mon && !actor.species ? actor : null, user: actor?.species || null, foes: enemyPts, allies: allyTargets.map((t) => partyPt(this, t)), from: actor?.side === 'ally' ? partyPt(this, actor) : undefined, crit,
        pops: Math.max(1, ...per.values()), dmg: (ev.results || []).some((r) => r.dmg >= 0), dur: ev.dur, tempo, big: (this.layout || []).some((m) => m.h > 84 && !m.c.dead),
      });
    }
    // こうどうした てきが うごく（こうげき・じゅもん・ブレス…）。lead: みかたに とどく じかん
    // 大技（第48回）を ためる 敵は ためる すがた（まつ 時間は ためる ほうに ふくまれる）
    // 時間は サーバーと おなじ 数（shared/ax-time.js）。hitAt … エフェクトの 時計で あたる 時間（おそい 設定の しぼり こみ）
    const axT = ev.axAnim ? axTiming(ev.axAnim, { tempo, ...ev.axOpts, targets: ev.axOpts.n, crit }) : null;
    const lead = actor && actor.side === 'enemy' && ev.t === 'act' ? (axT?.charge ? axEnemyPose(actor, ev.axAnim, ev.axOpts) : this.enemyAct(actor, fx, ab, allyTargets, wasTele)) : 0;
    // 大技の えに わたす もの（技の キー・2回目・合体技・的の かず・音。actorImg は 第49回から つかわない）
    const axOpts = ev.axAnim ? { ...ev.axOpts, who: actor?.side === 'ally' && !actor.mon && !actor.species ? actor : null, allyPts: this.allies().map((a) => this.allyPt(a)).filter(Boolean), sfx: (id) => { if (!this.destroyed) g.audio.sfx(id); }, actorImg: actor?.side === 'enemy' ? (this.layout || []).find((m) => m.c === actor)?.img || null : null } : {};
    // 味方が ためて いる 間は その 人の まども 光る
    if (axT?.charge && actor?.side === 'ally') {
      // 気（ki）は 黄色い オーラと おなじ 色（第49回）
      const col = axT.kind === 'ki' ? '#ffd23a' : axDef(ev.axAnim)?.charge?.color || '#ffd66b';
      for (let t = 0; t < axT.chargeAt; t += 300) this.fx.at(t, () => { if (!this.destroyed) this.glowStatus(actor.id, col); });
    }
    // 第84回 A班: うった れい丸の 数（れい丸の えんしゅつの 玉の 数。render/battlefx-r84a.js）
    setReiShots(fx.rei);
    let hitDelay = 0;
    // ムチ（グループ）・ブーメラン（全体）: 敵ごとに あたる じかんが ちがう（id → ms）
    let perHit = null;
    if (fx.type === 'attack' && fromAlly && fx.reach && enemyPts.length) {
      const hitTs = targets.filter((t) => t.side === 'enemy' && this.center(t));
      const crits = hitTs.map((t) => (ev.results || []).some((r) => r.id === t.id && r.crit));
      const times = this.fx.weaponReach(hitTs.map((t) => this.center(t)), fx.weapon, crits, { id: fx.weaponId, mon: actor?.mon });
      perHit = new Map(hitTs.map((t, i) => [t.id, times[i]]));
      hitDelay = Math.min(...times);
      g.audio.sfx(fx.weapon === 'boomerang' ? 'wind' : 'card');
    } else if (k1T) {
      if (enemyPts.length) hitDelay = k1T.hitAt;
    } else if (anim && anim !== 'none' && enemyPts.length) {
      if (fx.type === 'attack' && fromAlly) {
        // ぶきごとの エフェクト（あたる じかんが かえってくる）
        hitDelay = this.fx.weaponHit(enemyPts, fx.weapon, crit, { id: fx.weaponId, mon: actor?.mon });
        if (fx.weapon === 'bat') g.audio.sfx('bat');
        else if (fx.weapon === 'axe') g.audio.sfx('smash');
      } else {
        this.fx.play(anim, enemyPts, fx.element, { crit, fromAlly, ability: ev.ability, from: actor && (actor.side === 'ally' ? this.allyPt(actor) : this.center(actor)), ...axOpts });
        hitDelay = axT ? axT.hitAt : r27Hit(anim, ev.ability) ?? HIT_DELAY[anim] ?? 0;
      }
    }
    // 味方に かける 合体技（回復・ステージ）は、たたかいの 画面にも 大きく
    if (fx.type === 'dual' && anim && !enemyPts.length && !axT) this.fx.play(anim, [{ x: BW / 2, y: BH * 0.55 }], fx.element, { fromAlly: true });
    // 自分や 味方に かける 大わざ（金色のオーラ・解放のドラム・空調こう新）も、たたかいの 画面の 下（味方の いる ところ）に 大きく
    // 第48回の 大技を 味方に かける（回復・強化 など）: 味方の いちに（ためるのは つかった 人）
    else if (fromAlly && axT && !enemyPts.length) {
      const pts = allyTargets.length ? allyTargets.map((t) => partyPt(this, t)) : [{ x: BW / 2, y: BH - 22 }];
      if (allyTargets.length || axIsParty(anim)) this.fx.play(anim, pts, fx.element, { crit, fromAlly: true, ability: ev.ability, from: actor?.side === 'ally' ? partyPt(this, actor) : undefined, ...axOpts });
      hitDelay = axT.hitAt;
    } else if (!k1T && fromAlly && isPartyAnim(anim) && !enemyPts.length) {
      // 第137回: 敵の 体の 上では なく、味方の 欄の いちに（battle-partyfx.js）
      playPartyFx(this, anim, allyTargets, fx.element, allyFxKind(anim, fx, ab), { from: actor?.side === 'ally' ? partyPt(this, actor) : undefined });
    }
    // みかたへの えんしゅつ（てきの じゅもんは たまが とんでくる）
    if (anim && anim !== 'none' && allyTargets.length) {
      const kind = allyFxKind(anim, fx, ab);
      let d = lead;
      if (!fromAlly && !k1T && SPELL_ANIMS.has(anim) && !/^wind/.test(anim) && actor) {
        const from = this.center(actor);
        if (from) {
          this.fx.proj(this.allyPt(allyTargets[0]).x, BH + 8, ELEM_COLORS[fx.element] || ELEM_COLORS.dark, { from, travel: 240, delay: lead, size: 4.5 });
          d = lead + 240;
        }
      }
      if (!fromAlly && anim === 'breath') this.fx.tintAt(fx.element === 'fire' ? 'rgba(255, 120, 40, 0.16)' : 'rgba(200, 230, 255, 0.14)', 500 + lead);
      // ポケモンの 技が みんなに あたる: 出どころ（敵の まん中）から みんなの いちへ（render/battlefx-pokemon.js。あたる ときが うごきの おわりに あう）
      // 第45回の ドラクエふうの 技（dq_…）も おなじ。せかいじゅの子の 回復（味方に かける）も ここで みんなの いちに 出す
      // 第48回の 大技（敵が みんなに。味方が 味方に かけた ときは うえで 出した）も おなじ
      const pkHit = PK_ANIMS.has(anim) || DQ_ANIMS.has(anim) || !!axT;
      if (pkHit && !(axT && fromAlly)) {
        const from = actor && (actor.side === 'ally' ? this.allyPt(actor) : this.center(actor));
        const at = allyTargets.map((t) => this.allyPt(t));
        const hitMs = axT ? axT.hitAt : PK_HIT[anim] || DQ_HIT[anim] || 0;
        d = Math.max(lead, hitMs);
        const go = () => { if (!this.destroyed) this.fx.play(anim, at, fx.element, { crit, fromAlly: false, from: from || undefined, ability: ev.ability, ...axOpts, toParty: true }); };
        if (d - hitMs > 0) this.fx.at(d - hitMs, go);
        else go();
      }
      // てきの こうげきが こちらに あたる（がめんの てまえに 大きく）
      if (axT && fromAlly) d = Math.max(d, axT.hitAt);
      if (actor?.side === 'enemy' && !pkHit && !k1T) {
        const style = hitStyle(fx, ab, actor);
        const col = actColor('shimmy', fx, ab);
        allyTargets.forEach((t, i) => {
          const r = (ev.results || []).find((x) => x.id === t.id);
          if (!r?.miss) closeUp(this.fx, this.allyPt(t), style, (r?.dmg || 0) / (t.maxHp || 1), d + i * 60, col);
        });
      }
      if (k1T) d = Math.max(d, k1T.hitAt);
      allyTargets.forEach((t, i) => this.allyFx(t.id, kind, (d + (allyTargets.length > 1 ? i * (fromAlly ? RELAY_GAP : 60) : 0)) / tempo));
      if (!k1T && fromAlly && !pkHit && fx.type !== 'dual' && !isPartyAnim(anim)) playAllyR27(this.fx, anim, allyTargets.map((t) => partyPt(this, t)), { ability: ev.ability, element: fx.element, from: actor && partyPt(this, actor) });
      if (!hitDelay) hitDelay = d;
    }
    // じゅもんを となえた みかたは すこし ひかる
    if (fromAlly && actor?.side === 'ally' && ab && (ab.kind === 'spell' || ab.spellLike)) {
      this.glowStatus(actor.id, (ELEM_COLORS[fx.element] || ELEM_COLORS.light)[0]);
    }
    if (fx.type === 'poison') {
      for (const u of ev.upd || []) {
        const c = this.c.get(u.id);
        if (!c || !(c.status || []).includes('poison')) continue;
        if (c.side === 'ally') this.allyFx(c.id, 'poison');
        else {
          const pt = this.center(c);
          if (pt) this.fx.burst(pt.x, pt.y, ['#b06ae0', '#7a3aa8', '#d8a8ff'], 10, 30, { vy: -20 });
        }
      }
    }
    // 第5章 Step 9 の ノクト（本気）・ソリトゥスは、自分の 前ぶれの バナー（client/battle-final.js）
    if (fx.type === 'telegraph' && !FINAL_OWN_TELE.has(actor?.species) && !CH6_OWN_TELE.has(actor?.species)) { g.audio.sfx('warn'); this.banner(fx.banner ? fx.banner : fx.chant ? `！${chantWord(fx.chantSpell)}の前触れ！大きなダメージで止めろ！` : '！大技が来る！防御で身を守れ！', 'danger'); }
    // よみがえりの呪文を 止めた
    if (ev.chantBreak) { g.audio.sfx('crit'); this.banner(`${chantWord(ev.chantSpell)}を止めた！`, 'combo'); }
    // 第82回 A: ようかい化・おすわり！・ばくりゅうはで 返した（battle-r82a.js）
    r82aPresent(this, ev, hitDelay);
    // 第83回 B班: おにの手を 出した・ふういんに もどった・先生が かばった（battle-r83b.js）
    r83bPresent(this, ev);
    // 第84回 B班: すがたが かわった・飛竜しょう天はの かまえと やり返し（battle-r84b.js）
    r84bPresent(this, ev, hitDelay);
    // 第85回 B班: 二ひき同時の 2ひきめ・けっかいと かげろうが かかった 人の まどが 光る（battle-r85b.js）
    r85bPresent(this, ev, hitDelay);
    // 第85回 A班: となえた・早口・ギガ・スレイブ（battle-r85a.js）
    r85aPresent(this, ev);
    // 第86回 B班: れい丸が もどった・れい丸・しょう天は・みんなでとなえる・太極・ギガ・スレイブ（battle-r86b.js）
    r86bPresent(this, ev, hitDelay);
    // 第86回 A班: ためた力の 大きな 風・力を ためた・かけ橋が かばった・竜神の剣士の 2つの 属性の 剣（battle-r86a.js）
    r86aPresent(this, ev, hitDelay);
    // 第88回 M1班: 天地魔闘の構え・手刀の 反撃（カラミティエンド）・とける 時の 火の 鳥（battle-r88m.js）
    r88mPresent(this, ev, hitDelay);
    if (fx.type === 'stance') { g.audio.sfx('warn'); this.banner('！反撃の構え！なぐると反撃される', 'danger'); }
    // 合体技の よやくで まっていた 人が ダメージ: ゲージが 半分から やり直し（battle-dual.js）
    if (ev.dualBreak) onDualBreak(this, ev);
    if (fx.type === 'flee') g.audio.sfx('flee');
    if (fx.type === 'wagon') wagonSwapFx(this, ev);
    // 月の鏡・まぼろし・ボスの 大技（battle-ch4.js）
    ch4Present(this, ev, fx, anim, actor, lead);
    if (ev.combo >= 2 && !ev.dual) this.banner(`れんけい ${ev.combo}！`, 'combo');
    if (anim === 'minadein') g.audio.sfx('bolt');
    // 大技（第48回）の 音は render/axfx.js が ためる とき・はなつ ときに ならす
    const sfxId = axT || ev.c14aSong || ev.c14bScold ? null : (fx.type !== 'attack' && r27Sfx(anim, ev.ability)) || ANIM_SFX[anim];
    // K1 の 絵に かわった 技: 当たる 時間が おくれた ぶんだけ 音も あとに
    const sfxLate = k1T && enemyPts.length && sfxId ? Math.max(0, k1T.hitAt - (r27Hit(anim, ev.ability) ?? HIT_DELAY[anim] ?? 0)) / tempo : 0;
    if (sfxLate > 30) setTimeout(() => { if (!this.destroyed) g.audio.sfx(sfxId); }, sfxLate);
    else if (anim && sfxId) g.audio.sfx(sfxId);
    else if (fx.type === 'ability' && fromAlly && !axT) g.audio.sfx('spell');
    if (fx.anim === 'quake' && !k1T) {
      const q = () => { if (!this.destroyed) this.shake(500, 7); };
      if (lead) setTimeout(q, lead / tempo);
      else q();
    }
    // 文: ダメージ などの 行は、画面に 数が 出る 時に（前は 0.5〜1びょう 早かった）
    if (!this.isTalk(ev)) {
      const lines = ev.lines || [], at = (perHit ? Math.min(...perHit.values()) : hitDelay) / tempo;
      if (at > 60 && ev.t === 'act') this.say(lines, (ev.dur || 1000) - (pre || 0), leadLines(lines, ev.dual?.name || ev.name), at);
      else this.say(lines, ev.dur || 1000);
    }
    // けっか（じゅもんは あたった ときに）。only: その 敵の ぶん だけ（ムチ・ブーメラン）
    const apply = (only = null) => {
      if (this.destroyed) return;
      this.sayHit();
      let hurtAlly = false;
      // 大技で まっていた 味方の HPの 数（その あいだに つぎの 行動で かわって いたら そのまま）
      if (axHp?.size) {
        for (const [id, [was, now]] of axHp) { const c = this.c.get(id); if (c && c.hp === was) c.hp = now; }
        axHp.clear();
        this.renderStatus();
      }
      // 第134回 B1: 同じ 相手に 何回も 当たった 数は 1回ずつ ずらして 出す（さいごに「合計」。battle-hits.js・battle-hitpop.js）
      const pops = hitPops(ev.results || [], only);
      for (const r of ev.results || []) {
        if (only && r.id !== only) continue;
        const t = this.c.get(r.id);
        if (!t) continue;
        // まぼろしの 分身に 当たって 消えた（battle-ch4.js）
        if (r.vanish) { vanishFx(this, t); continue; }
        const k = pops.nth.get(r) || 0;
        const mh = pops.multi.has(r.id) ? ' mh' : '';
        if (k > 0) {
          setTimeout(() => {
            if (this.destroyed) return;
            if (r.dmg > 0) {
              if (t.side === 'enemy') t.flash = 320;
              else this.hitStatus(t.id, r.dmg / (t.maxHp || 1));
              g.audio.sfx(r.crit ? 'crit' : t.side === 'enemy' ? 'hit' : 'hurt');
              this.floatNum(t, String(r.dmg), `${r.crit ? 'crit' : ''}${mh}`, k);
            } else if (r.miss || r.dmg === 0) {
              this.floatNum(t, 'ミス', `miss${mh}`, k);
              g.audio.sfx('miss');
            }
          }, (k * hitPopGap(pops.count.get(r.id))) / tempo);
          continue;
        }
        // 第114回 A2班: 弱点の しるしの きろく（その 人が その 技で その 種類に 当てた）
        if (r.wk && ev.wk && t.species) {
          if (!this.wkLocal.has(ev.id)) this.wkLocal.set(ev.id, new Set());
          this.wkLocal.get(ev.id).add(wkToken(t.species, ev.wk));
        }
        if (r.aff && r.element && t.species) {
          this.tried.add(`${t.species}|${r.element}`);
          if (r.aff === 'weak' && r.dmg > 0) this.floatNum(t, '弱点！', 'weak');
        }
        if (r.dmg > 0) {
          if (t.side === 'enemy') {
            t.flash = 320;
            if (!fx.anim || fx.type === 'attack' || hitDelay) g.audio.sfx(r.crit ? 'crit' : 'hit');
          } else {
            hurtAlly = true;
            this.hitStatus(t.id, r.dmg / (t.maxHp || 1));
            g.audio.sfx(r.crit ? 'crit' : 'hurt');
          }
          this.floatNum(t, String(r.dmg), `${r.crit ? 'crit' : ''}${mh}`, mh ? 0 : -1);
        } else if (r.heal > 0) {
          this.floatNum(t, `+${r.heal}`, 'heal');
          if (t.side === 'ally') { if (!allyTargets.includes(t)) this.allyFx(t.id, 'heal'); } else this.fx.play('heal1', [this.center(t)].filter(Boolean));
        } else if (r.miss || r.dmg === 0) {
          this.floatNum(t, 'ミス', `miss${mh}`, mh ? 0 : -1);
          g.audio.sfx('miss');
        }
      }
      // 第134回 B1: 何回も 当たった 相手に「合計」の 数（さいごの 1回の あと）
      for (const p of pops.totals) {
        const t = this.c.get(p.id);
        if (!t) continue;
        const turn = this.turnNo;
        setTimeout(() => { if (!this.destroyed && this.turnNo === turn) this.floatNum(t, `合計${p.sum}`, 'total', 'total'); }, ((p.n - 1) * hitPopGap(p.n) + 260) / tempo);
      }
      // 味方が 大きな ダメージを 受けた（HPの 2わりいじょう・つうこん・ボス）: 画面が ゆれて 赤く 光る
      const bigHurt = (ev.results || []).some((r) => r.dmg > 0 && this.c.get(r.id)?.side === 'ally' && r.dmg >= (this.c.get(r.id).maxHp || 1) * 0.2);
      // いたみの 大きさで がめんが ゆれて、ふちが あかく なる
      const worst = Math.min(1, Math.max(0, ...(ev.results || []).filter((r) => r.dmg > 0 && this.c.get(r.id)?.side === 'ally').map((r) => r.dmg / (this.c.get(r.id).maxHp || 1))));
      if (hurtAlly && actor?.side === 'enemy') {
        this.fx.hitStop(120 + worst * 260, 0, 0.7 + worst * 3.5);
        this.fx.vignette('#ff2020', 460, Math.min(0.55, 0.2 + worst * 0.8));
      }
      if (hurtAlly && actor?.side === 'enemy' && (actor.boss || bigHurt || (ev.results || []).some((r) => r.crit))) {
        this.shake(bigHurt || actor.boss ? 380 : 300, 4 + worst * 8);
        // 赤い 光は ふち（vignette）で 見せて、画面 ぜんたいは うすく（赤の 点滅は 目に わるい）
        this.fx.guard.soften('#ff5a5a', 160);
      }
      for (const c of this.c.values()) {
        if (c.side === 'enemy' && !c.alive && !c.dead && (!only || c.id === only)) {
          // 第134回 B1: 何回も 当たって 倒れた 敵は、さいごの 数が 出てから 消える
          const n = pops.count.get(c.id) || 0;
          const die = () => { if (this.destroyed || c.dead) return; c.dead = 1; g.audio.sfx(c.vanished ? 'sparkle' : 'defeat'); };
          if (n >= 2) setTimeout(die, ((n - 1) * hitPopGap(n)) / tempo);
          else die();
        }
      }
    };
    if (perHit) {
      // あたった じゅんに ダメージの かずを 出す（エフェクトの 時計で。さいごに のこりも まとめて）
      for (const [id, ms] of perHit) this.fx.at(ms, () => apply(id));
      const rest = (ev.results || []).some((r) => !perHit.has(r.id));
      this.fx.at(Math.max(...perHit.values()) + 30, () => {
        if (this.destroyed) return;
        if (rest) for (const r of ev.results || []) if (!perHit.has(r.id)) apply(r.id);
        for (const c of this.c.values()) if (c.side === 'enemy' && !c.alive && !c.dead) c.dead = 1;
      });
    } else if (hitDelay > 0 && axT) this.fx.at(hitDelay, apply); // 大技は エフェクトの 時計で（おもい きかいでも はなつ 前に 数が 出ない）
    else if (hitDelay > 0) setTimeout(apply, hitDelay / tempo);
    else apply();
    if (ev.counter?.length) this.counterFx(ev.counter, counterRes, (perHit ? Math.max(...perHit.values()) : hitDelay) + 380);
    // えらんでいる とちゅうで たおれた・ねむった など
    afterShow(this);
    this.renderStatus();
    this.updateAutoBtn();
  }

  // ───────────── さくせん（つよさの まどを タップ） ─────────────
  // かえられるのは じぶん（オートの ときの さくせん）と じぶんの なかま（サーバーも たしかめる。world/tactics.js）
  canTactics(a) {
    const me = this.game.me?.id;
    return !!a && a.side === 'ally' && !a.fled && !!me && a.tacBy === me && !this.ended;
  }

  tacticsMenu(id) {
    const a = this.c.get(id);
    if (!this.canTactics(a) || this.destroyed) return;
    this.closeTactics();
    const self = a.kind === 'player';
    const now = a.tactics || 'balanced';
    // じぶんは「めいれいさせろ」なし（いつも じぶんで えらぶ）
    const items = Object.entries(TACTICS).filter(([k]) => !self || k !== 'manual')
      .map(([k, x]) => ({ label: x.name, html: tacticsItemHtml(x), value: k, right: k === now ? '今' : '', cls: k === now ? 'tac-now' : '' }));
    const m = new ListMenu(this.game.input, {
      items,
      sound: (x) => this.game.audio.sfx(x),
      start: Math.max(0, items.findIndex((it) => it.value === now)),
      back: '閉じる',
      onSelect: (it) => {
        this.closeTactics();
        if (it.value !== now) this.game.net.send({ t: 'battle', actor: id, tactics: it.value });
        tacticsToast(a, it.value, now);
      },
      onCancel: () => this.closeTactics(),
    });
    const box = el('div', { class: 'win b-tactics b-tacsel' },
      el('div', { class: 'bt-t', text: self ? `${a.name}の作戦（オートのとき）` : `${a.name}の作戦` }), m.root);
    box.addEventListener('click', (e) => e.stopPropagation());
    // 戦いの がめん ぜんたいの まんなか（えの ところが せまい スマホでも ぜんぶ 見える）
    this.root.append(box);
    this.menu?.blur();
    m.focus();
    this.tac = { id, box, menu: m };
    this.game.audio.sfx('cursor');
  }

  closeTactics() {
    const t = this.tac;
    if (!t) return;
    this.tac = null;
    t.menu.blur();
    t.box.remove();
    if (!this.invite && !talkBusy(this)) this.menu?.focus();
  }

  // さくせんが かわった（サーバーから）。めいれいさせろ に なった なかまは じぶんが うごかす
  onTactics(ev) {
    const c = this.c.get(ev.id);
    if (!c) return;
    c.tactics = ev.tactics;
    c.controller = ev.controller;
    c.auto = ev.auto;
    const mine = !!ev.controller && ev.controller === this.game.sid;
    if (mine && !this.mine.includes(ev.id)) {
      this.mine.push(ev.id);
      this.mine.sort((x, y) => (this.c.get(x)?.kind === 'player' ? 0 : 1) - (this.c.get(y)?.kind === 'player' ? 0 : 1));
      if (c.ready && c.alive && !c.auto && !this.readyQ.includes(ev.id)) {
        this.readyQ.push(ev.id);
        if (!this.cur) this.nextCommand();
      }
    } else if (!mine && this.mine.includes(ev.id)) {
      this.mine = this.mine.filter((x) => x !== ev.id);
      this.dropReady(ev.id);
    }
    if (this.tac?.id === ev.id) this.closeTactics();
    this.renderStatus();
  }

  // ───────────── 合体技（2人・3人・4人。battle-dual.js） ─────────────
  myDualOptions(a) { return myDualOptions(this, a); }
  dualMenu(opts) { return dualMenu(this, opts); }
  // 家族から 合体技に さそわれた
  showInvite(ev) { showInvite(this, ev); }

  closeInvite() {
    const iv = this.invite;
    if (!iv) return;
    this.invite = null;
    iv.menu.blur();
    iv.box.remove();
    if (!talkBusy(this)) this.menu?.focus();
  }

  // ───────────── だれが 何を したか ─────────────
  plate(ev) {
    const a = this.c.get(ev.id);
    if (!a || !ev.name) return;
    let cls = a.side === 'enemy' ? 'enemy' : 'ally';
    let who = a.name;
    let what = ev.sub ? `${ev.name} → ${ev.sub}` : ev.name;
    if (ev.dual) {
      cls = 'dual';
      who = (ev.dual.m || [ev.dual.a, ev.dual.b]).map((id) => this.c.get(id)?.name || '').join('＆');
      what = ev.dual.name;
    } else if (ev.hirameki) cls = 'hira';
    else if (ev.c17dKyu) { cls = 'ally'; who = ev.c17dKyu.name; what = '…きゅ！'; } // 第159回: 相棒の 小さな 声（ゼロバンの 名札に しない）
    else if (ev.c15dBuddy) { cls = 'ally'; who = ev.c15dBuddy.name || '相棒'; } // 第154回: 相棒が ほえる 場面（王の 名札に しない）
    const ai = a.side === 'ally' && (!a.controller || a.auto);
    this.plateEl?.remove();
    const e = el('div', { class: `b-plate ${cls}` }, el('span', { class: 'who', text: who }), ai ? el('span', { class: 'ai', text: 'オート' }) : null, el('span', { class: 'what', text: what }));
    this.stage.append(e);
    fitPlate(e, this.stage, this.stage.querySelector?.('.b-tools'));
    this.plateEl = e;
    clearTimeout(this.plateT);
    this.plateT = setTimeout(() => e.remove(), Math.max(1400, (ev.dur || 900) * 0.9, ev.axHold ? ev.axHold + 200 : 0));
    if (a.side === 'ally' && !ev.dual) this.glowStatus(a.id, ev.hirameki ? '#fff6b0' : '#9ad8ff');
  }

  // ひらめき！（電球と 大きな 文字）
  hiramekiFx(ev) {
    const h = ev.hirameki;
    this.game.audio.sfx('hirameki');
    this.fx.flashNow(220, '#fff6b0');
    const s = this.statusBoxes.get(h.actor);
    if (s) {
      const bulb = el('div', { class: 'bulb', html: BULB_SVG });
      s.box.append(bulb);
      setTimeout(() => bulb.remove(), 2000);
      this.glowStatus(h.actor, '#fff6b0');
    }
    const who = this.c.get(h.actor)?.name || '';
    const cut = el('div', { class: 'b-hira' }, el('div', { class: 'h0', html: BULB_SVG }), el('div', { class: 'h1', text: `${who}はひらめいた！` }), el('div', { class: 'h2', text: h.name }));
    this.stage.append(cut);
    setTimeout(() => cut.remove(), 1700);
  }

  // 合体技の カットイン（みんなの かおと 技の 名前）と とどめの えんしゅつ（render/dualfx.js）
  dualFx(ev) { dualFx(this, ev); }

  center(t) {
    const m = (this.layout || []).find((l) => l.c === t || l.c.id === t.id);
    if (!m) return null;
    return { x: m.x + m.w / 2, y: m.y + m.h / 2, w: m.w, h: m.h, foot: m.y + m.h };
  }

  // みかたの いち（がめんの てまえ・したの ほう。まどの じゅんばん）
  allyPt(t) {
    const list = this.allies();
    const n = Math.max(1, list.length);
    const i = Math.max(0, list.findIndex((a) => a.id === t.id));
    return { x: BW / 2 + (i - (n - 1) / 2) * Math.min(58, (BW * 0.8) / n), y: BH - 22 };
  }

  // てきの うごき（こうげき・じゅもん・ブレス…）。へんじ: みかたに とどく じかん
  enemyAct(actor, fx, ab, allyTargets, finisher) {
    const kind = enemyActKind(fx, ab, actor);
    const pt = kind && this.center(actor);
    if (!pt) return 0;
    const to = allyTargets.map((t) => this.allyPt(t));
    return startEnemyAct(this.fx, actor, pt, kind, to, { fx, ab, finisher: finisher && kind !== 'charge' });
  }

  // おもくて カクカク する きかいでは え の こまかさを 1だんずつ さげる（3ばい → 2ばい → 1ばい）
  // 細かく 描いた ボスの ために 上げて いる ときは、まず それを やめる（battleRes は そのまま）
  checkQuality(dt) {
    this.avgDt = this.avgDt ? this.avgDt * 0.9 + dt * 0.1 : 16;
    if (this.res > 1 && this.time > 2500 && this.time - (this.resAt || 0) > 1500 && this.avgDt > 38 && this.avgDt > heavyLimit()) {
      // 第138回 V9: こまかい 魔物は すぐに 消さない。1だんめ … 画面の 細かさを ふつうに・のこりの コマを かかない、2だんめ … この 戦いだけ これまでの 絵
      if (this.monOn && this.fineOff) { this.monOff = true; this.monHeavy = true; }
      else if (this.res > battleRes) { this.fineOff = true; if (this.monOn) MONS.lite = true; }
      else battleRes = this.res - 1;
      this.res = this.monOn && !this.monOff ? this.monRes() : battleRes;
      this.resAt = this.time;
      this.avgDt = 16;
      this.canvas.width = BW * this.res;
      this.canvas.height = BH * this.res;
    }
  }

  // たたかいの はやさ（せっていの はやさに エフェクトも あわせる）
  fxTempo() {
    // サーバーから きた「戦いの速さ（エフェクト）」（前の セーブも ならした あと の あたい）
    return Math.max(0.5, Math.min(2, this.fxSpeed || 1));
  }

  // 第134回 B1: 敵の 足もとの 札が 下の はしの 帯（スマホの たての「星の子の光」など）に かくれない ように、札の 下の はし（キャンバスの 高さ。0.5びょうごとに はかる）
  hudMarkBottom() {
    if (this.hmbAt !== undefined && Math.abs(this.time - this.hmbAt) < 500) return this.hmb;
    this.hmbAt = this.time;
    let bottom = BH - 1;
    const hud = this.stage?.querySelector?.('.c9a-hud');
    if (hud && this.canvas?.getBoundingClientRect) {
      const r = this.canvas.getBoundingClientRect(), h = hud.getBoundingClientRect();
      // 帯が キャンバスの 下の 半分に ある 時だけ（横の パソコンでは 左上）
      if (h.height > 0 && r.height > 0 && h.top > r.top + r.height / 2 && h.top < r.bottom) bottom = Math.max(BH * 0.6, Math.floor(((h.top - r.top) / r.height) * BH) - 1);
    }
    this.hmb = bottom;
    return bottom;
  }

  // k … 同じ 相手に 何回も 当たった 時の 何回目か（0 から。ずらして 前の 数と かさならない。-1 … ずらさない・'total' … 合計の 所。battle-hitpop.js）
  floatNum(t, text, cls, k = -1) {
    let px, py;
    const [ox, oy] = k === 'total' ? totalPopOffset(t.side) : k >= 0 ? hitPopOffset(k, t.side) : k === -1 && cls !== 'weak' ? nextPopOffset(t, performance.now(), text) : [0, 0];
    if (t.side === 'enemy') {
      const p = this.center(t);
      if (!p) return;
      const r = this.canvas.getBoundingClientRect();
      const sr = this.stage.getBoundingClientRect();
      px = r.left - sr.left + p.x / BW * r.width;
      py = r.top - sr.top + (p.y - 8) / BH * r.height;
      const e = el('div', { class: `dmg ${cls}`, text, style: { left: `${px + ox}px`, top: `${py + oy}px` } });
      this.floatEl.append(e);
      // となりの 敵の 数と 重ならない だんに（battle-hitpop.js の clearPop）
      if (cls !== 'weak') {
        const w = e.offsetWidth, h = e.offsetHeight, x = Math.max(w / 2, Math.min(sr.width - w / 2, px + ox));
        // 第138回: 下の 帯（星の子の光 など）に かくれない（前は「合計」の 下の 半分が かくれた）
        const bottom = Math.min(sr.height, r.top - sr.top + (this.hudMarkBottom() + 1) / BH * r.height);
        const y = Math.min(py + oy, bottom - h * 0.5);
        const dy = y - (py + oy) + clearPop(this.livePops || (this.livePops = []), { id: t.id, x, y, w, h: h * 0.8 }, performance.now(), { own: k === 'total', top: 0, bottom });
        if (dy) e.style.top = `${py + oy + dy}px`;
        if (x !== px + ox) e.style.left = `${x}px`; // 画面の はしで 切れない
      }
      setTimeout(() => e.remove(), 1150);
    } else {
      const s = this.statusBoxes.get(t.id);
      if (!s) return;
      const e = el('div', { class: `dmg ${cls}`, text, style: { left: `calc(50% + ${ox}px)`, top: `calc(40% + ${oy}px)` } });
      s.box.append(e);
      setTimeout(() => e.remove(), 1150);
    }
  }

  // power: HPに たいする ダメージの わりあい（大きいほど 大きく ゆれて あかく ひかる）
  hitStatus(id, power = 0) {
    const s = this.statusBoxes.get(id);
    if (!s) return;
    s.box.classList.remove('hit');
    void s.box.offsetWidth;
    s.box.classList.add('hit');
    if (power > 0 && s.box.animate) {
      const k = Math.min(1, power * 2.5);
      const px = Math.round(3 + k * 6);
      const red = `0 0 0 2px #000, 0 0 ${Math.round(8 + k * 14)}px rgba(255, 50, 50, ${(0.5 + k * 0.45).toFixed(2)})`;
      s.box.animate([
        { transform: 'translate(0, 0)', boxShadow: red },
        { transform: `translate(${-px}px, 1px)` },
        { transform: `translate(${px}px, -1px)` },
        { transform: `translate(${-Math.round(px / 2)}px, 0)` },
        { transform: 'translate(0, 0)', boxShadow: '0 0 0 2px #000' },
      ], { duration: 300 + k * 200, easing: 'ease-out' });
    }
  }

  // みかたの まどの うえの えんしゅつ（ひっかき・ほのお・こおり・かいふく・↑↓ など）
  // 第138回 V9: 次の 人の 番が 来た。前の 技の「合計」と 大技の 絵の のこり（PERFECT! など）を 早く おわらせる（重なると 読めない）
  hush() {
    this.turnNo = (this.turnNo || 0) + 1;
    for (const e of this.root?.querySelectorAll?.('.dmg.total') || []) e.classList.add('bye');
    if (this.prevAx) this.fx.rush();
  }

  allyFx(id, kind, delay = 0) {
    const run = () => {
      if (this.destroyed) return;
      const s = this.statusBoxes.get(id);
      if (!s) return;
      const e = el('div', { class: `afx afx-${kind}` });
      if (kind === 'up') e.textContent = '▲ ▲ ▲';
      else if (kind === 'down') e.textContent = '▼ ▼ ▼';
      else if (kind === 'sleep') e.textContent = 'Z z z';
      s.box.append(e);
      setTimeout(() => e.remove(), 950);
    };
    if (delay > 0) setTimeout(run, delay);
    else run();
  }

  // 反撃の構えの 敵が、こうげきして きた 味方に やりかえす（delay: こうげきが あたった あと）
  counterFx(list, results, delay) {
    const g = this.game;
    const tempo = this.fxTempo();
    setTimeout(() => {
      if (this.destroyed) return;
      this.banner('反撃された！', 'danger');
      list.forEach((k, i) => {
        const by = this.c.get(k.actor), t = this.c.get(k.target);
        if (!t) return;
        const r = results.find((x) => x.id === t.id);
        const lead = (by ? this.enemyAct(by, { type: 'attack' }, null, [t], false) : 0) + i * 120;
        setTimeout(() => {
          if (this.destroyed) return;
          if (!r || r.miss || !(r.dmg > 0)) {
            this.floatNum(t, 'ミス', 'miss');
            g.audio.sfx('miss');
            return;
          }
          const pow = r.dmg / (t.maxHp || 1);
          closeUp(this.fx, this.allyPt(t), 'claw', pow, 0, '#ffa22a');
          this.hitStatus(t.id, pow);
          this.floatNum(t, String(r.dmg), r.crit ? 'crit' : '');
          g.audio.sfx(r.crit ? 'crit' : 'hurt');
          this.fx.vignette('#ff2020', 460, Math.min(0.5, 0.2 + pow * 0.8));
          this.shake(320, 4 + pow * 8);
        }, lead / tempo);
      });
    }, delay / tempo);
  }

  glowStatus(id, color) {
    const s = this.statusBoxes.get(id);
    if (!s) return;
    s.box.animate([{ boxShadow: `0 0 0 2px #000, 0 0 18px ${color}` }, { boxShadow: '0 0 0 2px #000' }], { duration: 700 });
  }

  banner(text, cls = '') {
    // 第135回 F5: 行動の 間が みじかく なったので、前の「れんけい 2！」が 残って いたら 消す（同じ 所に 重なる）
    if (cls === 'combo') for (const o of this.stage.querySelectorAll?.('.b-banner.combo') || []) o.remove();
    const b = el('div', { class: `b-banner ${cls}`, text });
    this.stage.append(b);
    setTimeout(() => b.remove(), 1600);
  }

  shake(ms, px = 5) {
    const a = Math.round(px), b = Math.round(px * 0.4), c = Math.round(px * 0.6);
    this.stage.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-a}px,${b}px)` }, { transform: `translate(${a}px,${-b}px)` }, { transform: `translate(${-c}px,${Math.round(b / 2)}px)` }, { transform: 'translate(0,0)' }], { duration: ms });
  }

  // ───────────── まいフレーム ─────────────
  update(dt) {
    this.time += dt;
    this.fx.tempo = this.fxTempo();
    this.checkQuality(dt);
    // メッセージの じゅんばん
    // 第105回: 会話は 読み終わるまで（client/battle-talk.js の talkFinish が showing を けす）
    talkUpdate(this, dt);
    if (this.showing && !this.showing.talk) {
      this.showing.left -= dt;
      if (this.showing.left <= 0 || this.queue.length > 2) this.showing = null;
    }
    if (!this.showing && this.queue.length) {
      const ev = this.queue.shift();
      const talk = this.isTalk(ev);
      this.showing = { left: Math.max(350, (ev.dur || 900) * 0.75, ev.axHold || 0), talk };
      this.present(ev);
      if (talk && !this.talk) this.showing = null;
    }
    if (!this.showing && !this.queue.length && this.endPending && !this.ended) {
      this.ended = true;
      this.closeMenus();
    }
    // ゲージを なめらかに（ウェイトで だれかが えらんでいる 間は 1ミリも うごかさない）
    const locked = !!this.showing || this.choosingPause() || talkBusy(this) || this.actLeft > 0;
    if (this.actLeft > 0) this.actLeft -= dt;
    // 第135回 F5: だれも 選んで いない 間は サーバーが ゲージを 早送り（shared/battle-pace.js の flowSteps）
    const flow = locked || someoneChoosing(this.c.values()) ? 1 : PACE.flow;
    for (const c of this.c.values()) {
      if (!c.alive || c.ready || locked) continue;
      // 前ぶれの 間に 人が えらんで いる: 敵の ゲージは 止まる（サーバーと おなじ。shared/battle-tell.js）
      //   第118回 R4: 1人の 戦い・tellAll の ボスは 味方も 止まる（サーバーの { t: 'hold', all }）
      if (this.tellHold && (this.tellHoldAll || c.side === 'enemy')) continue;
      if (c.rate && c.atb < 100) c.atb = Math.min(99.5, c.atb + c.rate * dt * (this.fxSpeed || 1) * 0.6 * flow);
      if (c.flash > 0) c.flash -= dt;
      if (c.lunge > 0) c.lunge -= dt;
    }
    for (const c of this.c.values()) {
      if (c.flash > 0) c.flash -= dt;
      if (c.lunge > 0) c.lunge -= dt;
      if (c.dead > 0 && c.dead < 2) c.dead += dt / 500;
      if (c.appear > 0) c.appear -= dt / 400;
      if (c.act && (c.act.age += dt * this.fx.tempo) >= c.act.dur) c.act = null;
    }
    this.fx.update(dt); // はやさは fx.tempo で かける
    this.updateGauges();
    // 第77回 C: ピンチ（仲間の HP）・ボスの だん（client/audio-scene.js）
    this.game.sceneAudio?.battleTick({ combatants: this.c.values(), boss: this.boss, ended: !!(this.endPending || this.ended), hasFlag: (f) => !!this.game.field?.hasFlag?.(f) });
    this.draw();
  }

  // 第138回: こまかい 魔物を 出すか、画面の 細かさを きめて、絵を 先に たのむ（戦いの 始まり）
  //   細かさは スマホの 本当の 画素数に（6ばいで かいて ちぢめると、線が ぬけて 重い）
  monStart() {
    this.monOn = !this.fineOff && MONS.battleOn(this.devPx || 0) && this.enemies().some((c) => MONS.has(battleArt(c.species)));
    this.monAll = false;
    if (!this.fineOff && MONS.battleOn(this.devPx || 0)) warmBodies(this.allies().map((c) => c.species)); // 第139回 M1: 自分だけの 技の 主役（render/skfx-m1-body.js）
    if (!this.monOn) return;
    this.monUsed = true;
    const list = this.enemies(), widths = list.map((c) => monsterBox(battleArt(c.species))[0] + 6);
    let k = 1;
    while (widths.reduce((s, w) => s + (w - 6) * k + 6, 0) > BW - 12 && k > 0.55) k -= 0.05;
    MONS.warm(monNames(list), this.monRes() * k);
    MONS.also(monNext(list));
  }
  monRes() { return this.fineOff ? BRES : Math.max(BRES, Math.min(FINE_RES_MAX, this.devPx || FINE_RES_MAX)); }

  // 第65回: 細かく 描いた ボス（monsterFine が 1より 大きい）が いる 間の がめんの こまかさ
  fineRes() {
    const fine = !this.fineOff && this.enemies().some((c) => !(c.dead >= 2) && monsterFine(c.species) > 1);
    const want = fine ? Math.max(battleRes, Math.min(FINE_RES_MAX, battleRes * 2)) : this.monOn ? this.monRes() : battleRes;
    if (want === this.res) return;
    this.res = want;
    this.canvas.width = Math.round(BW * want);
    this.canvas.height = Math.round(BH * want);
  }

  // サーバーの「ウェイトモードで 止まっている」と おなじ かんがえかた
  choosingPause() {
    if (!this.waitMode) return false;
    // 第118回 R4: 家族の 戦い（人が 動かす 家族の キャラが 2人 以上）は 止めない（shared/battle.js の familyFight）
    if (familyFight(this.c.values())) return false;
    for (const c of this.c.values()) if (c.side === 'ally' && c.controller && !c.auto && c.alive && c.ready) return true;
    return false;
  }

  // これまでの 絵。まだ かいて いない 絵は 1コマに 1まいだけ かく（5ひき いっぺんに かくと 始まりが 引っかかる）。へんじ null … この コマは まだ
  oldSprite(c, frame) {
    // 第156回: こまかい 絵を 出さない 機械でも、かわった 姿（曲の 構え・持って いる 物・大きく なった など）の 絵を 出す。かけない 時は 下の ふだんの 絵
    const form = this.monOn ? '' : formOf(c);
    if (form && !this.badForm?.has(form)) {
      try {
        if (monsterDrawn(form, frame)) return monsterCanvas(form, frame);
        if (!this.drewOld) { const img = monsterCanvas(form, frame); this.drewOld = true; return img; }
        if (monsterDrawn(form, 1 - frame)) return monsterCanvas(form, 1 - frame);
      } catch { (this.badForm ||= new Set()).add(form); }
    }
    const sp = c.down14c && fineOf(`${c.species}~weak`) ? `${c.species}~weak` : battleArt(c.species); // 第147回: ほしがりの 弱った すがた（こまかい 絵を 出さない 機械でも）
    // こまかい 絵が すぐ とどきそうな 間は まつ（できた 敵から 出る）。おそい 時だけ これまでの 絵の 1コマ目を 出し、ぜんいん そろってから 切りかえる
    if (this.monOn && !this.monAll && MONS.has(sp)) { if (this.time < 700) return null; frame = 0; }
    if (monsterDrawn(sp, frame)) return monsterCanvas(sp, frame);
    if (this.drewOld) return monsterDrawn(sp, 1 - frame) ? monsterCanvas(sp, 1 - frame) : null;
    this.drewOld = true;
    return monsterCanvas(sp, frame);
  }

  computeLayout() {
    this.drewOld = false;
    const list = this.enemies().filter((c) => !(c.dead >= 2));
    if (this.monOn && !this.monAll) this.monAll = monNames(list).every((sp) => MONS.ready(sp));
    // え の 大きさは res（こまかさ）で わって ほんとうの 大きさに
    const sprites = list.map((c) => {
      const frame0 = Math.floor(this.time / 420 + (c.slot || 0)) % 2;
      // 鏡のうつし身（パーティーの 人の 絵）・水のろう（中の 人）は battle-temple.js
      // 絵が かわって いる 魔物（まくの 色・おこった・デカ〜）の こまかい 絵（battle-mon-state.js）。まだの 間は ふだんの こまかい 絵
      const st = this.monOn ? monState(c) : null, f1 = st && monFrameAt(c, this.time), big = st && this.monAll && (MONS.battle(st.sp, f1) || MONS.battle(battleArt(c.species), f1));
      if (big) { const [w0, h0] = monsterBox(battleArt(c.species)); return { c, img: big, iw: w0 * st.k, ih: h0 * st.k, over: MONS.over(st.sp) }; }
      if (st && !this.monAll && this.time < 700) { const [w0, h0] = monsterBox(battleArt(c.species)); return { c, img: null, iw: w0 * st.k, ih: h0 * st.k, over: null }; }
      const own = templeSprite(c, frame0, this.time) || noctoSprite(c, frame0) || tokei6Sprite(c) || c7iSprite(c, frame0);
      if (own?.fineAs) { const [w0, h0] = monsterBox(own.fineAs); return { c, img: own, iw: w0, ih: h0, over: MONS.over(own.fineAs) }; }
      if (own) return { c, img: own, iw: own.width / (own.res || 1), ih: own.height / (own.res || 1), over: null };
      const sp = battleArt(c.species), k1 = this.monOn ? 1 : formK(c), [iw, ih] = monsterBox(sp).map((v) => v * k1);
      // こまかい 絵: ならべかたは これまでの わくの まま、絵だけ さしかえる（over … わくの 外へ はみ出す 分）
      // 第156回: とちゅうで こまかい 絵を やめた 機械（monAll の まま）でも、かわった 姿を 出す。まだの 間は ふだんの 姿・かけなかった 時は これまでの 絵の 姿
      const form = this.monAll && !this.monOn ? formOf(c) : '', f2 = form && MONS.has(form) ? MONS.battle(form, monFrameAt(c, this.time)) : null;
      if (f2) return { c, img: f2, iw, ih, over: MONS.over(form) };
      const fine = !(form && MONS.ready(form)) && (this.monAll || (this.monOn && !c.oldPic)) ? MONS.battle(sp, monFrameAt(c, this.time)) : null;
      if (fine) return { c, img: fine, iw, ih, over: MONS.over(sp) };
      const img = this.oldSprite(c, frame0);
      if (img) c.oldPic = true;
      return { c, img, iw, ih, over: null };
    });
    let scale = 1;
    const totalW = () => sprites.reduce((s, x) => s + x.iw * scale + 6, 0);
    while (totalW() > BW - 12 && scale > 0.55) scale -= 0.05;
    let x = (BW - totalW()) / 2 + 3;
    const baseY = 124;
    return sprites.map(({ c, img, iw, ih, over }) => {
      const w = iw * scale, h = ih * scale;
      const out = { c, img, x, y: baseY - h, w, h, over };
      x += w + 6;
      return out;
    });
  }

  draw() {
    if (this.monOn && this.monOff) this.monOn = false;
    if (this.monOn) { MONS.take(); MONS.heroes.tick(); }
    // 細かく 描いた ボスが いる 間は こまかさを 2ばいに（いなく なったら もどす。キャンバスの 大きさが かわるので さいしょに）
    this.fineRes();
    const x = this.ctx;
    x.imageSmoothingEnabled = false;
    const so = this.fx.shakeOffset;
    if (so.x || so.y) {
      x.fillStyle = '#000';
      x.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    // なかみは BW×BH の まま、res ばい（ふつうは BRES）の こまかさで かく
    const R = this.res;
    // はいけいは こまかさに あわせて 1かいだけ 大きく しておく（まいかい のばすと おもい）
    if (!this.bgHi || this.bgHi.width !== Math.round(BW * R)) {
      this.bgHi = makeCanvas(Math.round(BW * R), Math.round(BH * R));
      const bx = ctxOf(this.bgHi);
      if (this.bg.width > BW) { bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = 'high'; } // こまかい 背景（第140回）
      bx.drawImage(this.bg, 0, 0, this.bgHi.width, this.bgHi.height);
    }
    x.setTransform(1, 0, 0, 1, Math.round(so.x * R), Math.round(so.y * R));
    // 第138回: 大技の 背景が 前の コマで ぜんぶ おおって いたら、下に かくれる 背景は かかない（軽く する）
    const hid = this.fx.covered && !so.x && !so.y;
    if (!hid) x.drawImage(this.bgHi, 0, 0);
    this.fx.covered = false;
    x.setTransform(R, 0, 0, R, so.x * R, so.y * R);
    const skyDt = Math.min(100, this.time - (this.skyT ?? this.time)); this.skyT = this.time;
    if (this.skyBg && !hid) this.skyBg.drawBack(x, skyDt, this.game.audio);
    drawAxBack(x, this.fx);
    const snap = (v) => Math.round(v * R) / R;
    this.layout = this.computeLayout();
    const wkMarks = this.wkPrevMarks();
    drawUnder(this.fx, x);
    // 大きな 敵・ならんだ 群れ: 当たった 時に 何回も チカチカ させない（目に やさしく。render/flashguard.js）
    const calm = this.layout.reduce((s, m) => s + (m.c.flash > 0 || m.c.dead > 0 ? m.w * m.h : 0), 0) > BW * BH * BLINK_AREA;
    for (const m of this.layout) {
      if (!m.img) continue;
      const c = m.c;
      const put = (img, X, Y, W, H) => monPut(x, img, m.over, X, Y, W, H);
      let dx = 0, dy = Math.round(Math.sin(this.time / 300 + (c.slot || 0)) * 1);
      if (c.flash > 0) dx = Math.round(Math.sin(c.flash / 20) * 2);
      const alpha = c.dead > 0 ? Math.max(0, 1 - (c.dead - 1)) : 1;
      if (c.dead > 0 && c.dead < 1.2 && !c.vanished && !calm && Math.floor(this.time / 60) % 2) continue;
      const base = c.appear > 0 ? 1 - c.appear : c.dead > 1 ? alpha : 1;
      x.globalAlpha = base;
      // まぼろしの 分身が いる 戦いの 本物: 足もとに 小さな 影（battle-ch4.js）
      if (c.shade && c.alive) drawShade(x, m, base);
      // 砂に もぐっている（ねらえない）: すがたの かわりに 砂の 山（砂が もり上がると 大きく ゆれる。battle-ch4.js）
      if (c.burrow && c.alive && !c13bBurrowArt(c)) {
        (c.burrowIn === 'sky' ? drawSkyBurrow : drawBurrow)(x, m, this.time, c.burrow === 2, base);
        x.globalAlpha = 1;
        continue;
      }
      // がめんより こまかい え は なめらかに ちぢめる（ドットが ぬけないように）
      { const r = m.img.res || 1; x.imageSmoothingEnabled = m.img.mon || r > R * 1.01 || (R !== Math.round(R) && r > 1); }
      x.imageSmoothingQuality = 'high';
      // ためこみ中の ボスは あかく ひかる（呪文を となえている ときは むらさき）
      if (c.telegraph && c.alive) {
        const pulse = 0.4 + Math.sin(this.time / 90) * 0.3;
        x.globalAlpha = pulse;
        put(white(m.img, c.chant !== null && c.chant !== undefined ? '#b07aff' : '#ff3a3a'), snap(m.x + dx) - 2, snap(m.y + dy) - 2, m.w + 4, m.h + 4);
        x.globalAlpha = base;
      }
      // 反撃の構え: だいだいいろに ひかる（物理で こうげきすると 反撃される）
      if (c.stance && c.alive) {
        const pulse = 0.45 + Math.sin(this.time / 140) * 0.25;
        x.globalAlpha = pulse * base;
        put(white(m.img, '#ffa22a'), snap(m.x + dx) - 2, snap(m.y + dy) - 2, m.w + 4, m.h + 4);
        x.globalAlpha = base;
      }
      // こうどうちゅうの すがた（とびこむ・ためる・はく など。あしもとを きじゅんに のびちぢみ）
      const P = c.act ? actPose(c.act) : null;
      const sx = P ? P.sx : 1, sy = P ? P.sy : 1;
      if (P) { dx += P.dx; dy += P.dy; }
      const w = m.w * sx, h = m.h * sy;
      const px = snap(m.x + m.w / 2 + dx - w / 2), py = snap(m.y + m.h + dy - h);
      if (P && P.aura && P.auraA > 0) {
        const r = Math.max(w, h) * 0.8;
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = P.auraA * 0.6 * base;
        x.drawImage(glowSprite(P.aura), px + w / 2 - r, py + h / 2 - r, r * 2, r * 2);
        x.globalCompositeOperation = 'source-over';
        x.globalAlpha = P.auraA * 0.8 * base;
        put(white(m.img, P.aura), px - 1.5, py - 1.5, w + 3, h + 3);
      }
      if (P && P.ghost) {
        // ざんぞう
        for (const [lag, ga] of [[70, 0.18], [35, 0.3]]) {
          const G = actPose(c.act, c.act.age - lag);
          const gw = m.w * G.sx, gh = m.h * G.sy;
          x.globalAlpha = ga * base;
          put(white(m.img, '#ffffff'), m.x + m.w / 2 + dx - P.dx + G.dx - gw / 2, m.y + m.h + dy - P.dy + G.dy - gh, gw, gh);
        }
      }
      x.globalAlpha = base;
      const wa = hitWhite(this.fx.guard, c, calm);
      if (wa < 1) put(m.img, px, py, w, h);
      if (wa > 0) {
        x.globalAlpha = wa * base;
        put(white(m.img), px, py, w, h);
        x.globalAlpha = base;
      }
      if (P && P.white > 0) {
        x.globalAlpha = P.white * base;
        put(white(m.img), px, py, w, h);
      }
      // 水の衣・光（呪文を はね返す）・大波の 前ぶれ（battle-temple.js）
      templeDraw(this, x, m, c, px, py, w, h, base, white);
      // 見通しの目で 読んで いる 間、アルゴスの 3つの 目が 光る（battle-ch5.js）
      towerDraw(this, x, m, c, px, py, w, h, base);
      // まぼろしの 分身が 消える: むらさきに ゆらいで うすく なる
      if (c.vanished && c.dead > 0) {
        x.globalAlpha = 0.7 * base;
        put(white(m.img, '#c8a0ff'), px + Math.sin(this.time / 40) * 1.5, py, w, h);
      }
      // ねらい（グループの ときは その グループ みんなに ▼。すこし しろく ひかる）
      const tg = this.targeting;
      const aimed = tg?.side === 'enemy' && c.alive && (tg.mode === 'group' ? !!this.hoverGroup && c.species === this.hoverGroup : this.hover === c.id);
      if (aimed) {
        x.globalAlpha = (0.16 + 0.12 * Math.sin(this.time / 110)) * base;
        put(white(m.img), px, py, w, h);
      }
      x.imageSmoothingEnabled = false;
      x.globalAlpha = 1;
      if (aimed) {
        x.fillStyle = '#ffd66b';
        const ax = Math.round(m.x + m.w / 2);
        const ay = Math.round(m.y - 6 + Math.sin(this.time / 120) * 2);
        x.fillRect(ax - 3, ay - 3, 6, 2); x.fillRect(ax - 2, ay - 1, 4, 2); x.fillRect(ax - 1, ay + 1, 2, 2);
      }
      // 反撃の構えの しるし（頭の 上で ひらいた はさみ ＞＜ が ゆれる）
      if (c.stance && c.alive) {
        const sx0 = Math.round(m.x + m.w / 2), sy0 = Math.round(m.y - 4 + Math.sin(this.time / 160) * 1.5);
        const open = Math.floor(this.time / 280) % 2;
        x.fillStyle = '#2a1206';
        x.fillRect(sx0 - 9, sy0 - 5, 18, 10);
        x.fillStyle = '#ffb03a';
        for (const sgn of [-1, 1]) {
          // 左は ＞、右は ＜（まん中の 点が 内がわ）
          const bx = sx0 + sgn * (5 + open);
          x.fillRect(bx - 1, sy0 - 3, 2, 2); x.fillRect(bx - 1 - sgn * 2, sy0 - 1, 2, 2); x.fillRect(bx - 1, sy0 + 1, 2, 2);
        }
        x.fillStyle = '#ffe2a8';
        x.fillRect(sx0 - 1, sy0 - 1, 2, 2);
      }
      // よみがえりの呪文を となえている（ミイラの王アンク）: 頭の 上に「止める まで」の ゲージ。
      // ダメージが たまって 金色が いっぱいに なると とぎれる。まわりを 古い 文字の 光が まわる
      if (c.chant !== null && c.chant !== undefined && c.alive) {
        const gw = Math.min(48, Math.max(28, Math.round(m.w * 0.5)));
        const gx = Math.round(m.x + m.w / 2 - gw / 2), gy = Math.max(3, Math.round(m.y - 8));
        x.fillStyle = '#1a0a2a';
        x.fillRect(gx - 1, gy - 1, gw + 2, 5);
        x.fillStyle = '#5a2a9a';
        x.fillRect(gx, gy, gw, 3);
        x.fillStyle = Math.floor(this.time / 200) % 2 ? '#ffd66b' : '#fff0a8';
        x.fillRect(gx, gy, Math.round(gw * Math.min(1, c.chant)), 3);
        x.fillStyle = '#d8b8ff';
        for (let k = 0; k < 4; k++) {
          const ang = this.time / 260 + k * (Math.PI / 2);
          x.fillRect(Math.round(m.x + m.w / 2 + Math.cos(ang) * m.w * 0.42), Math.round(m.y + m.h * 0.35 + Math.sin(ang) * 7), 2, 2);
        }
      }
      // じょうたい いじょう
      if (c.alive && (c.status || []).includes('sleep') && Math.floor(this.time / 500) % 2) {
        x.fillStyle = '#ffffff';
        x.font = '8px monospace';
        x.fillText('Z', Math.round(m.x + m.w - 6), Math.round(m.y + 4));
      }
      if (c.alive && (c.status || []).includes('confuse')) {
        x.fillStyle = '#ffe066';
        const a = this.time / 150;
        x.fillRect(Math.round(m.x + m.w / 2 + Math.cos(a) * 8), Math.round(m.y - 2 + Math.sin(a) * 2), 2, 2);
      }
      // 第115回: 技・戦うに カーソルが ある 時の 弱点の しるし（絵の すぐ 下。battle-wk.js）。札は その 下に 1行
      const wk = c.alive && !(c.dead > 0) && !c.burrow ? wkMarks?.get(c.id) : null;
      if (wk) drawWkTag(x, m, wk, BH - 1, this.wkPrev?.blocks);
      // バフ・デバフ・じわじわ回復の 札（足もと。のこりの 行動の 回数。battle-buffs.js）
      drawEnemyMarks(x, m, c, this.hudMarkBottom(), wk ? { below: WK_TAG_H + 1.5, rows: 1 } : undefined);
    }
    this.skyBg?.drawFront(x, skyDt);
    this.fx.draw(x);
    c14aFront(this, x); // 第145回: 曲の 札は 技の 絵より 手前
    drawName17(this, x); // 第159回: 名前が もどる 時の 大きな 名前（第5部 第3章 第4幕）
    x.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ───────────── おわり ─────────────
  // けっか（第31回）: ぜんぶの 行を 1画面に 出す。1回の タップ（クリック・Z/Enter/スペース・ゲームパッドA）で とじる（ui/result.js）
  //   レベルアップは 1人 1〜2行の まとめ。レベルアップの きょくは 1回だけ（勝利の きょくの あと）
  //   中みが まどに 入りきらない ときは、タップで 下へ スクロールしてから とじる
  showResult(msg) {
    return new Promise((resolve) => {
      this.closeMenus();
      const g = this.game;
      const au = g.audio;
      if (msg.outcome === 'win') au.play('victory', { force: true });
      else if (msg.outcome === 'lose') au.play('lose', { force: true });
      else au.stop(0.3);
      // ジングルの あとに たたかいの きょくに もどらない（とじたら フィールドの きょく）
      au.resumeTrack = null;
      const sheet = new ResultSheet(msg.lines || [], performance.now());
      if (!sheet.lines.length) return resolve();
      // うしろの まど（たたかいの メッセージ・コマンド）は からに して、けっかだけを 見せる
      this.cmdEl.innerHTML = '';
      this.msgEl.innerHTML = '';
      this.clearInfo();
      const list = el('div', { class: 'res-lines' });
      for (const r of sheet.rows) {
        if (r.grow) {
          // 「ユウ　Lv12→15！　HP+20　力+9」: 名前・上がった もの・強さ
          const row = el('div', { class: `res-${r.kind} res-grow ${r.kind === 'level' ? 'lvup' : ''}` },
            el('span', { class: 'rg-name', text: r.grow.name }),
            el('span', { class: 'rg-up', text: `${r.grow.ups}！` }));
          // 「回復+8」の とちゅうで おりかえさない
          if (r.grow.stats) row.append(el('span', { class: 'rg-st' }, ...r.grow.stats.split('　').map((t) => el('span', { text: t }))));
          list.append(row);
          continue;
        }
        const row = el('div', { class: `res-${r.kind}`, text: r.line });
        if (r.kind === 'job' || /^[★☆]/.test(r.line)) row.classList.add('gold');
        else if (r.kind === 'learn' || r.kind === 'item' || r.kind === 'found') row.classList.add('good');
        paintRare(row, r.line); // 落とした レア装備に 色と ★（ui/rarity.js）
        list.append(row);
      }
      const more = el('div', { class: 'res-more', text: '▼' });
      // 第61回: パーティーの 仲間は、リーダーが とじた 時に いっしょに とじる（自分では とじない。スクロールは できる）
      const follow = msg.followLeader ? el('div', { class: 'res-follow', text: `${msg.followLeader}が閉じると、一緒に閉じます` }) : null;
      const box = el('div', { class: 'win b-result scroll' }, list, ...(follow ? [follow] : []), more);
      this.root.append(box);
      this.resultBox = box;
      // 音は 1回ずつ: レベルアップの きょく（勝利の きょくの あとに つづけて）・職業レベル・道具
      if (sheet.has('level') && msg.outcome === 'win') au.resumeTrack = 'levelup';
      else if (sheet.has('job')) au.sfx('key');
      if (sheet.has('item') || sheet.has('found')) setTimeout(() => au.sfx('item'), 250);
      for (const who of new Set(sheet.levelNames)) {
        const a = this.allies().find((x) => x.name === who);
        if (a) this.glowStatus(a.id, '#ffd66b');
      }
      let finished = false;
      const moreT = setTimeout(() => { if (!finished) more.classList.add('on'); }, sheet.waitLeft(performance.now()));
      const advance = () => {
        if (finished || sheet.waitLeft(performance.now()) > 0) return;
        // 入りきらない ときは まず 下へ（さいごまで 見てから とじる）
        if (box.scrollTop + box.clientHeight < box.scrollHeight - 4) {
          box.scrollTop += Math.max(40, box.clientHeight * 0.8);
          return;
        }
        // リーダーを まつ（リーダーが 切れた 時の ために、しばらく たったら 自分でも とじられる）
        if (follow && !leaderGone && performance.now() < followUntil) return;
        if (sheet.tap(performance.now())?.close) finish();
      };
      const followUntil = performance.now() + FOLLOW_MAX_MS;
      let leaderGone = false;
      const free = (who) => { leaderGone = true; if (follow) follow.textContent = `${who}がいないので、押すと閉じます`; };
      if (follow && this.leaderLost) free(this.leaderLost);
      else if (follow) this.onLeaderFree = free;
      if (follow) {
        const onLeader = () => {
          leaderGone = true;
          // まどが 出た すぐ あとなら、少しだけ 見せてから とじる
          setTimeout(() => finish(), Math.max(0, sheet.readyAt + FOLLOW_SHOW_MS - performance.now()));
        };
        if (this.leaderClosed) onLeader();
        else this.onLeaderClose = onLeader;
      }
      const h = { el: box, onNav: (a) => { if (a === 'a' || a === 'b') advance(); } };
      // がめんの どこを さわっても すすむ
      const onTap = (e) => {
        e.preventDefault();
        advance();
      };
      this.root.addEventListener('click', onTap);
      g.input.push(h);
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(moreT);
        // とじた あとに レベルアップの きょくが ならない ように
        if (au.resumeTrack === 'levelup') au.resumeTrack = null;
        g.input.pop(h);
        this.root.removeEventListener('click', onTap);
        this.closeResult = null;
        this.onLeaderClose = this.onLeaderFree = null;
        resolve();
      };
      // 画面が こわされた（つぎの たたかいが はじまった など）ときも とじる
      this.closeResult = finish;
    });
  }

  // 第61回: リーダーが けっかの まどを とじた（game.js の 'resultClose'）。まだ まどが 出ていなければ 出た 時に とじる
  leaderClose() {
    this.leaderClosed = true;
    this.onLeaderClose?.();
  }

  // 第155回: 待って いた リーダーが いなく なった（game.js の 'resultFree'）: 自分で すぐ 閉じられる
  leaderFree(who) {
    this.leaderLost = who || 'リーダー';
    this.onLeaderFree?.(this.leaderLost);
  }

  destroy() {
    this.destroyed = true;
    if (this.monUsed && this.time > 4000) MONS.fought(!!this.monHeavy);
    MONS.trim(); // こまかい 魔物の 絵: さいきんの ものだけ のこす
    this.game.sceneAudio?.battleEnd();
    this.unbindPad?.();
    talkUnbind(this);
    this.closeTactics();
    this.closeResult?.();
    this.closeMenus();
    removeEventListener('resize', this.onResize);
    document.fonts?.removeEventListener?.('loadingdone', this.onFonts);
    this.ro?.disconnect();
    this.root.innerHTML = '';
    this.root.hidden = true;
  }
}
