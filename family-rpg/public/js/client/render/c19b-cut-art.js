// 第6部 第2章 第2幕の 大写し（画面 いっぱいの 絵）の 一覧 ※ ネタバレ注意。名前と 長さと 渡す 値の 表は docs/part6-c19b.md の 6
import * as O from './c19b-cut-oto.js';
import * as K from './c19b-cut-kemuri.js';
import * as T from './c19b-cut-hito.js';
import * as H from './c19b-cut-te.js';
import * as U from './c19b-cut-umi.js';
import * as S from './c19b-cut-soto.js';
import * as M from './c19b-cut-mimi.js';
const CUTS = { f_shio: O.shio, f_kaeru: O.kaeru, f_entotsu: K.entotsu, f_hareru: K.hareru, f_isu: K.isuFutatsu, f_ippon: K.ippon, f_hikie: T.hikie, f_te: T.te, f_musubu: H.musubu, f_tama: H.tama, f_zurasu: H.zurasu, f_hiotoshi: H.hiotoshi, f_kizami: H.kizami, f_kami: H.kami, f_chizu: H.chizu, f_shiwa: H.shiwa, f_nihon: U.nihon, f_yonhon: U.yonhon, f_yadorigi: U.yadorigi, f_soto: S.soto, f_ho: S.ho, f_mimi: M.mimi, f_nani: M.nani, f_taku: M.taku };
export const CUTS19B = Object.keys(CUTS);
export const paintCut19b = (id, W, H, o, env) => CUTS[id]?.(W, H, o, env) || null; // o … 台本の { who, n, asa, at, name, susu, far … }
