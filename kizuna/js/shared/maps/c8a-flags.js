



export const C8 = { start: 'c8_start', kingdom: 'c8_kingdom', moon: 'c8_moon', pet: 'c8_pet', deep: 'c8_deep', jafar: 'c8_jafar' };


export const ARRIVE8 = 'c8a_arrive'; // 第8章で はじめて 千年前の コガネ地方に 来た
export const ENTRY8 = 'c8a_entry'; // 王の間の 月の 石板が 開いた（地下への かいだんが あらわれた。千年前）

export const PF8 = (n) => (n === 1 ? C8.moon : n === 5 ? C8.deep : `c8a_f${n}`);
export const NADIA4 = 'c8a_nadia4'; // 4階の 休み所で 王女ナディアに 会った
export const VOICE7 = 'c8a_voice7'; // 7階の 休み所の 入口で 大臣の 声を 聞いた
export const WIN8 = 'c8a_win'; // 大臣ジャハールに 勝った（さいごの 場面の とちゅうで 切れた ときの 続き）
export const KING8 = 'c8a_king'; // 王さまが 目を さました（地下の 場面を 見おえた。のこりは 王の間の 場面）



export const MIRROR8 = (n, k) => `c8a_m${n}_${k}`;


export const LETTER8 = {
start: (k) => `c8a_l${k}_start`, // たのまれた（3 … 王女ナディアが 手紙を 書いてくれた）
bury: (k) => `c8a_l${k}_bury`, // 千年前で うめた（3 … 月の 箱に 入れた）
found: (k) => `c8a_l${k}_found`, // 今で 見つけた（ごほうびは この 時に 1回だけ）
};
export const LETTER8_KEYS = [1, 2, 3];
export const LETTER8_SIDE = [1, 2]; // より道の 手紙
export const LETTER8_PALACE = 3; // 地下迷宮 5階の 月の 門の 手紙
export const NADIA_LETTER = 'c8a_nadia_letter'; // 大事な物「王女ナディアの手紙」（月の 箱に 入れると なくなる）


export const C7_FIELD_ID = 'c7_field'; // 千年前の コガネ地方（第7章。緑の王国が ある）
export const SOUTH_ID = 'south'; // 今の コガネ地方（第4章。王都サファラが ある）
export const c8aMapId = (n, now = false) => `c8a_palace_${n}f${now ? '_now' : ''}`;
export const C8A_FLOORS = 8;
export const C8A_NOW_FLOORS = 7; // 今の がわ（サファラの 宮殿の 地下）が ある 階。8階は 千年前だけ
export const C8A_REST = [4, 7]; // 休み所（いずみ）の ある 階
export const C8A_BOSS_FLOOR = 8;
export const C8A_PET_FLOOR = 4; // オウムのイアゴンが 待つ 階（Step 1 の さいご）


const KX = 15, KY = 84; // 緑の王国・王都サファラの 左上（maps/c7-flags.js の KINGDOM・south.js の SOUTH_PLACES.safara）
const K = (x, y) => ({ x: KX + x, y: KY + y });

export const STAIR8 = K(33, 28);
export const THRONE8 = K(25, 26); // 王の いす（緑の王）
export const HALL8 = K(25, 24); // 王の 前（さいしょの 場面で 立つ 所）
export const JAHAR8 = K(27, 25); // 大臣ジャハール（王の 右）
export const KINGDOM_IN8 = K(25, 13); // 王国の まん中（大通り）
