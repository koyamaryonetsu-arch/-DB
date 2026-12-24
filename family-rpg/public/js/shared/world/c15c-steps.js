// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）: 船の 入江の 魔物
//   ・見はりの 灯りを よける 遊び・からくりおり・船長の 場面が すむ まで（c15c_boss）は 出ない。まだ すんで いない 人が 1人でも 入江に いる 間は、みんなの 所で 消える
import { MAPS } from '../maps/index.js';
import { C15C, C15C_MAP } from '../maps/c15c-flags.js';

export function coveQuiet(world) {
  for (const s of world.sessions.values()) if (s.inWorld && s.map === C15C_MAP.cove && !world.worldFlags(s)?.[C15C.boss]) return true;
  return false;
}
if (MAPS[C15C_MAP.cove]) MAPS[C15C_MAP.cove].symBlock = (world) => coveQuiet(world);
