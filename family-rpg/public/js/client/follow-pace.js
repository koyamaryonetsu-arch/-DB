// 自動追跡（リーダーに ついていく）の 歩く・止まる・走る（client/field.js の followStep）。DOM を 使わない（test/smooth-party.test.js）
//   前は「1.4マスより 近いと 止まる・遠いと 歩く」「3.2マスより 遠いと 走る」の 1本の さかい目だけ だった。
//   同じ 速さの リーダーの 後ろでは ちょうど さかい目に いるので、1びょうに 2〜9回も 止まる・歩く を くり返し、自分と カメラが カクカクした。
//   今は: さかい目に はばを もたせ、近い 時は 少し ゆっくり・遠い 時は 少しずつ 速く（いちばん 速い 時の 速さは 前と 同じ）
import { FOLLOW_STOP } from '../shared/join-rule.js';

export const GO = FOLLOW_STOP + 0.35; // 止まって いる 時は、ここまで はなれたら 歩きだす（戦いに 入れる きょり JOIN_NEAR 2.4 より 内がわ）
export const WALK_FULL = FOLLOW_STOP + 0.5, WALK_MIN = 0.4; // ふつうに 歩く きょり・いちばん ゆっくり
export const RUN_ON = 3.2, RUN_OFF = 2.0; // 走りだす・歩きに もどる（走って 角を 曲がると 2.3マスくらいまで ちぢむので、それより 近く）
const RAMP = 2.0, RUN_FULL = 2.8; // 走る 速さが ふえはじめる・いちばん 速く なる きょり（空で いっしょに 乗って いる 絵は 3マス まで。sky.js の ridingAlong）

// st … { on 歩いて いる, far 走って いる }・dl リーダーまでの きょり・run … 走る 速さ（歩く の 何ばい）
// → 0 止まる / 歩く 速さの 何ばい か
export function followPace(st, dl, run) {
  if (dl < FOLLOW_STOP || (!st.on && dl < GO)) { st.on = st.far = false; return 0; }
  st.on = true;
  st.far = st.far ? dl > RUN_OFF : dl > RUN_ON;
  if (st.far) return 1 + (run - 1) * Math.max(0, Math.min(1, (dl - RAMP) / (RUN_FULL - RAMP)));
  return Math.min(1, WALK_MIN + (1 - WALK_MIN) * (dl - FOLLOW_STOP) / (WALK_FULL - FOLLOW_STOP));
}

// 向き: ななめに 歩く 時、たてと よこが 毎フレーム 入れかわらない ように、今の 向きを 少し ひいきする
export function faceKeep(dir, ix, iy, keep = 1.35) {
  const hor = dir === 'left' || dir === 'right', ax = Math.abs(ix) * (hor ? keep : 1), ay = Math.abs(iy) * (hor ? 1 : keep);
  return ax > ay ? (ix > 0 ? 'right' : 'left') : iy > 0 ? 'down' : 'up';
}
