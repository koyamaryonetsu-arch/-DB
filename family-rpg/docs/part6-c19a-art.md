# 第6部 第2章 第1幕（c19a）絵の名前と番号

ネタバレ注意。設計は `part6/plan-c19.md`、せりふは `part6/serifu-c19a.txt`。1マス = 16、秒は絵が始まってからの時間。
ここに書いた名前と番号は、変えない（増やす時は下に足す）。

## 1. 地図のタイル（2401〜2480 土地 `C19A_`・2481〜2500 物語 `C19AX_`。`shared/tiles.js`・`render/tiles-c19a.js`）
名前の終わりの `2` は、変わった後の形（種の島 = 種が舞った後、雨の島 = 雨がやんだ後）。
| 番号 | 名前 | 何 | 歩ける |
|---|---|---|---|
| 2401 | `DWALL` | 根と土のかべ（水の高さの線） | × |
| 2402 | `DMUD` | しめった床 | ○ |
| 2403 | `DPLANK` | 船着き場の板 | ○ |
| 2404 | `DWATER` | 暗い水 | × |
| 2405 | `DGLOW` | 外の白い明るさ | × |
| 2406 | `DPROP` | 船着き場の物 | × |
| 2411 | `SEA` | 根の海（すき通った水。`sail`） | 舟 |
| 2412 | `MOYA` | もや（`sail`） | 舟 |
| 2413 | `ISLT` | 遠くの島:種の島 | × |
| 2414 | `ISLA` | 遠くの島:雨の島 | × |
| 2415 | `ISLF` | 遠くの島:白い島 | × |
| 2416 | `ISLG` | 遠くの島:だいだい色の島 | × |
| 2417 | `ROOTUP` | 水の上に出た根 | × |
| 2418 | `SPROP` | 海の物 | × |
| 2421 | `TSAND` | 種の島の浜 | ○ |
| 2422 | `TMOSS` | まだらの地面（こけ・砂・赤土） | ○ |
| 2423 | `TMOSS2` | まだらの地面（舞った後） | ○ |
| 2424 | `TPATH` | 道 | ○ |
| 2425 | `TWOODS` | 森のかべ | × |
| 2426 | `TWOODS2` | 森のかべ（舞った後） | × |
| 2427 | `TBED` | 花だん | × |
| 2428 | `TBED2` | 花だん（舞った後） | × |
| 2429 | `TSOIL` | 丸く耕した土 | ○ |
| 2430 | `TWATER` | 種の島の水 | × |
| 2431 | `TCLIFF` | 段・岩 | × |
| 2432 | `TROOT` | 根の穴の広場 | ○ |
| 2433 | `TDOCK` | 舟着きの板 | ○ |
| 2434 | `TPROP` | 種の島の物 | × |
| 2435 | `TVINE` | 水の上のつるの橋（橋つる） | ○ |
| 2436 | `TLADR` | 段にかかるはしご木 | ○ |
| 2441 | `ASTONE` | 雨の島の石だたみ | ○ |
| 2442 | `ASTONE2` | 石だたみ（やんだ後） | ○ |
| 2443 | `ASTEP` | 石段 | ○ |
| 2444 | `ASTEP2` | 石段（やんだ後） | ○ |
| 2445 | `AWALL` | 段のかべ | × |
| 2446 | `AWALL2` | 段のかべ（やんだ後） | × |
| 2447 | `AWATER` | 水路の水（雨の輪） | × |
| 2448 | `AWATER2` | 水路の水（鏡） | × |
| 2449 | `ACHAN` | 水があったり無かったりする水路 | × |
| 2450 | `ACHAN2` | 同じ水路（鏡） | × |
| 2451 | `ADRY` | 干上がった水路の底（道になる） | ○ |
| 2452 | `AFORK` | 分かれ道のます | × |
| 2453 | `AMOOR` | 葉の舟の乗り場 | ○ |
| 2454 | `AGRASS` | 雨の島のこけ | ○ |
| 2455 | `AGRASS2` | 雨の島のこけ（やんだ後） | ○ |
| 2456 | `AFALL` | 段から段へ落ちる水 | × |
| 2457 | `AFALL2` | 落ちる水の跡（やんだ後） | × |
| 2458 | `ADOCK` | 雨の島の舟着きの板 | ○ |
| 2459 | `APROP` | 雨の島の物 | × |
| 2460 | `AFORK2` | 分かれ道のます（鏡） | × |
| 2465 | `HULLF` | 船の腹の下の床 | ○ |
| 2466 | `HULLW` | 船の腹のかべ | × |
| 2467 | `HPROP` | 船の腹の下の物 | × |

骨組みの字（`c19a-rows.js`）→ タイル
- 船着き場: `W` `r` → `DWALL`・`.` → `DMUD`・`p` `k` → `DPLANK`・`~` → `DWATER`（向こうの出口は `DGLOW`）
- 根の海: `~` → `SEA`・`m` → `MOYA`・`r` → `ROOTUP`・`k` → `TDOCK`・`I` → 東 `ISLT`・西 `ISLA`・北西 `ISLF`・北東 `ISLG`。船着き場のまわりだけ `DWALL`
- 種の島: `W` → `TWOODS`・`.` → `TMOSS`・`p` → `TPATH`・`~` → `TWATER`・`R` → `TCLIFF`・`s` → `TSAND`・`F` → `TBED`・`S` → `TSOIL`・`C` → `TROOT`・`k` → `TDOCK`・`o` → `TPROP`
- 雨の島: `W` `R` → `AWALL`（上の面が、水をはった段）・`=` → `ASTONE`（段の上り下りの所だけ `ASTEP`）・`.` → `AGRASS`・`~` `T` → `AWATER`・`a`〜`d` → `ACHAN`（干上がると `ADRY`）・`+` → `AFORK`・`D` → `AMOOR`・`k` → `ADOCK`・`o` → `APROP`。船の腹の下は `HULLF` `HULLW` `HPROP`

しくみ
- `TMOSS` のまだら（雪国のこけ・砂漠の砂・南の赤土）と `TBED` の花の色は、場所で決まる。置く人は番号を1つ置くだけ
- `SEA` は岸からの近さで明るくなる。波が無いので動かない。動くのは `AWATER` `ACHAN` `AFALL`（雨の輪。0.42秒ごと）だけ
- `TWOODS` と `AWALL`（`2` も）は、絵が4つあり、場所で決まる

## 2. 地面の一枚絵（`prints` の `art`。`render/c19a-ground.js`。`x` `y` は絵のまん中のマス）
- `ne19` … 根の海の底を通る大きな根。海の地図に1つだけ置く: `{ art: 'ne19', x: 47.5, y: 35.5, w: 96, h: 72 }`。島・もや・船着き場のまわりは、絵の中でうすく消える。`ROOTUP` の所はあけてある（骨組みの `r` を動かしたら、`c19a-ground.js` の `UP` も直す）
- `nehiro19` … 種の島の奥の広場の、穴から四方へのびる根（w 25 h 13.6）／`uzu19` … うずの形にねた草（種が舞った後）
- `tsuru19`（橋つる。w・h ＝ すき間のマス+2）・`hasigo19`（はしご木の横の橋）・`mizo19`（石を並べたみぞ。たて）・`sure19`（すれたみぞ2本。よこ）・`ato19`（舟の形のうすい板）・`niji19`（段の水にうつる虹）・`kane19`（底の鐘と、うき）

## 3. 置き物（`scenery` の `k`。`render/c19a-parts.js`・`c19a-parts2.js`）
置く所は `shared/maps/c19a-decor.js` に、地図ごとにまとめてある（森と段のふちの木は、かべの形から決まる。通れる所は変えない）。
- 船着き場・海: `qkui0` `qkui1` くい、`qne0` 太い根、`qnagagutu` 長ぐつ、`qnagahana` 花を植えた長ぐつ、`qshizumi` しずんだ舟、`qkane` 鐘、`qneW` 水の上の根
- 種の島: `qski0`〜`5` 木、`qskusa0` `1` 草と花、`qskata` 穴へかたむいた木、`qsbagh` `l` `f` ふくろ、`qshne` つるの根もと、`qslki` はしご木、`qsfusen` ふうせん草、`qsmeh` `l` `f` 小さくしか育たない形、`qsmi0` `1` 実の山、`qsishi` 石、`qshashira` きざみの柱、`qsfuda0`〜`3` 札、`qschigau` 名前と合わない札、`qsie` 家、`qsido` 井戸、`qskusayama` 抜いた草、`qsoke` おけ、`qshouki` ほうき、`qsippon` 葉だけの一本、`qstsubomi` つぼみ、`qshana` 白い花、`qsana` 穴、`qskabu` かぶ、`qstarai` 行商のたらい舟
- 雨の島: `qahashira` 石の柱、`qautuwa0`〜`3` 器、`qatarai` `qanabe` `qabin` たらい・なべ・びん、`qafuse` ふせた茶わん、`qane0` `1` 寝台、`qayu` 湯わかし、`qatokei` 雨の時計、`qakasa` 立てたかさ、`qakasah` 開いたかさ、`qatana` たな、`qaisu` `qatsukue`、`qaakari` 明かり、`qahappa` 葉、`qaitaL` `R` `U` `D` 分かれ道の板、`qaana` `qaana2` 穴（前・後）、`qaki0` `1` 木、`qakoke` こけの石、`qafune` さかさの船、`qahara` `qahashi` 船の腹のかべ、`qakumo` 雨雲

## 4. 人（`render/c19a-people.js`。向き4つ・歩き。後ろに気もち `_warau` `_odoroku` `_tojiru` `_nayamu` `_kuchi`）
- `c19a_hakobe`＋`_kusa` `_miru` `_ueru` `_sugu` `_yubi` `_fuku` `_oke` `_fuda` `_haku` `_sit`
- `c19a_toyo`＋`_sit` `_hari` `_yunomi` `_sityunomi` `_fukin` `_kasa` `_furu`
- `c19a_tsuyu`＋`_sit` `_shii` `_ne` `_yoko` `_ue` `_kashige` `_sode` `_nozoku`
- `c19a_okumi`＋`_tarai` `_nure` `_tarainure`

## 5. 小道具（`c18x_` を前に付ける。`render/c19a-props-art.js`。同じ名前の仮の絵を置きかえる）
- 舟: `c19boat_向き`・`c19happa_向き` は手前のふち（人の前）、`…_b` は中と向こうのふち（人の後ろ）、`…_all` は人のいない舟。3つとも同じ大きさ・同じ場所
- 育つ物: `c19bag_h` `l` `f`・`c19grow_…`・`c19ne_…`、板 `c19ita_L` `R` `U` `D`（矢じるしは、画面で見えている向き）
- 柱 `c19hashira`（種の島）・`c19hashira_a`（雨の島）、穴 `c19ana`・`c19ana_a`（雨の島）、寝台 `c19nedoko` `c19nedoko2`、`c19chigau`、ほかは `c19fuda` `ha` `tsubomi` `hana` `kabu` `tane` `ishi` `kusa` `oke` `nabe` `tarai` `bin` `naga` `nagahana` `kasa` `tana` `yu` `kuda` `kumo` `tsugi` `fuse`

## 6. 空気（地図の `air18`。`render/c19a-air.js`）
`c19dock` 外の明かりの帯・`c19sea` 水の光と、舟の後ろの消えない2本の線・`c19tane` 綿毛（舞った後は多く、上へ）・`c19ame` 前は雨のけむり、後は湯気。点めつはしない
