// 第6部 第2章 第1幕の 大写し（画面 いっぱいの 絵）の 一覧 ※ ネタバレ注意。名前と 長さの 表は docs/part6-c19a-art.md
import * as T from './c19a-cut-te.js';
import * as U from './c19a-cut-umi.js';
import * as S from './c19a-cut-soto.js';
import * as N from './c19a-cut-tane.js';
import * as A from './c19a-cut-ame.js';
const CUTS = { e_dan: A.dan, e_hara: A.hara, e_sora: A.sora, e_yamu: A.yamu, e_hi: A.hi, e_kadan: N.kadan, e_chigau: N.chigau, e_mau: N.mau, e_dock: U.dock, e_umi: U.umi, e_yottsu: U.yottsu, e_nami: U.nami, e_nami_te: U.namiTe, e_soto_hata: S.hata, e_soto_hamil: S.hamil, e_soto_kare: S.kare, e_te: T.te, e_nuime: T.nuime, e_hodoku: T.hodoku, e_fude: T.fude, e_hana: T.hana, e_ippon: T.ippon, e_kusa_ne: T.kusaNe, e_kusa_hana: T.kusaHana, e_kusa_ha: T.kusaHa, e_kizami: T.kizami, e_shiwa: T.shiwa, e_chizu: T.chizu };
export const CUTS19A = Object.keys(CUTS);
export const paintCut19a = (id, W, H, o, env) => CUTS[id]?.(W, H, o, env) || null; // o … 台本の { step, cloth, n, name, big … }
