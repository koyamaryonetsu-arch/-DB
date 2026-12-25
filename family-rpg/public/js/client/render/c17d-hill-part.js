// 第5部 第3章 第4幕（第159回 土地の 絵の 係）: 谷の 北の、低い 丘。ただいま号が この 上に すわる（置き方は shared/maps/c17d-hill.js）。map.scenery の hill17
//   影も この 絵の 中（おりて くる 船の 影 → すわった あとの 影）。船の 絵は 足もとに 10ドットの あきが あるので、丘の 上の 面に のる
import { at } from './mon-fine-kit.js';
import { kit } from './c15-buddy-art.js';
import { so } from './c17b-scene-parts.js';
const TURF = so(['#4a8a48', '#5ea450', '#78bc5c', '#94d06c', '#b8e48c', '#e8fcc0'], '#2f5a3c'), LEAFY = so(['#3a6c40', '#4e8848', '#6ca854', '#90c868', '#bce48c', '#eefcc4'], '#28483c'), STONE = so(['#8c887c', '#a8a494', '#c4c0ac', '#dcd8c4', '#f0ecdc', '#ffffff'], '#5a564e');
export function hill17(cv) {
  const K = kit(cv, at(0, 0, 0, 1)), id = K.poly([[-92, 0], [-86, -7], [-70, -15], [-44, -20], [-10, -22], [26, -21], [58, -17], [80, -9], [91, 0], [60, 2], [0, 3], [-60, 2]], TURF, { sph: [-14, -16, 104, 22] }, 5);
  for (let i = 0; i < 7; i++) K.glow(-4, -11, 78 - i * 4, 8.4 - i * 0.7, '#284438', 0.085); // 船の やわらかい 影
  for (const l of [[[-84, -5], [-60, -10], [-40, -9]], [[36, -6], [62, -8], [80, -4]], [[-24, -2], [0, -3.4], [20, -2]]]) K.crease(l, 1, -0.16, [id]);
  for (const [x, y, k] of [[-80, -4, 1], [-66, -1, 1.2], [-34, 0.6, 0.9], [-6, 1.4, 1.1], [30, 1, 1], [60, 0, 1.2], [78, -3, 0.9]]) for (const [a, h] of [[-2, 5], [0, 7], [2.2, 5.4]]) K.lock([x + a * k * 0.5, y], [x + a * k, y - h * 0.6 * k], [x + a * 1.6 * k, y - h * k], 1.3 * k, LEAFY);
  K.ball(-74, -1.6, 4.6, 3, STONE, { cast: false }); K.ball(70, -1.4, 3.8, 2.6, STONE, { cast: false });
  [[-56, -3], [-46, -0.6], [-18, -1], [14, -0.4], [44, -1.6], [52, -4], [-88, -1], [84, -1.4]].forEach(([x, y], i) => { for (let j = 0; j < 5; j++) K.dot(x + Math.cos(j * 1.257) * 1.5, y + Math.sin(j * 1.257) * 1.3, 1.05, 1, ['#ffffff', '#ffd8e4', '#fff0b0'][i % 3]); K.dot(x, y, 0.85, 0.8, '#ffb83c'); });
}
export const SCENE_PARTS_17D = { hill17: { w: 190, h: 40, x: 95, y: 33, paint: hill17, c: 1 } };
