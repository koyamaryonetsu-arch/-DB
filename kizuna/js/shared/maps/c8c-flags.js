



export const C8C = { sky: 'c8_sky', spring: 'c8_spring', fortress: 'c8_fortress', kamek: 'c8_kamek', engine: 'c8_engine', bowser: 'c8_bowser' };


export const ARRIVE8C = 'c8c_arrive'; // 第3幕で はじめて 千年前の ミドリナ地方に 来た
export const ENTRY8C = 'c8c_entry'; // 森に ささった ようさいの いかりの くさりを、リオンと のぼれる ように なった

export const PF8C = (n) => (n === 1 ? C8C.fortress : n === 5 ? C8C.engine : `c8c_f${n}`);
export const POCO8C = 'c8c_poco4'; // 4階の 休み所で 泉の里の 子ポコに 会った
export const VOICE8C = 'c8c_voice7'; // 7階の 休み所で 大魔王の 声を 聞いた
export const WIN8C = 'c8c_win'; // 初代大魔王クッパードに 勝った（さいごの 場面の とちゅうで 切れた ときの 続き）
export const CALM8C = 'c8c_calm'; // ようさいの 上の 場面を 見おえた（のこりは 泉の里の 場面）
export const CAGE8C = 'c8c_cage_open'; // 8階の まほうの おりが 開いた（さいごの 場面の とちゅう）



export const DEV8C = (n, k) => `c8c_d${n}_${k}`;

export const ROOT8C = (n, k) => `c8c_r${n}_${k}`;


export const LETTER8C = {
start: (k) => `c8c_l${k}_start`, // たのまれた（3 … ポコが 手紙を 書いてくれた）
bury: (k) => `c8c_l${k}_bury`, // 千年前で うめた（3 … 鉄の ポストに 入れた）
found: (k) => `c8c_l${k}_found`, // 今で 見つけた（ごほうびは この 時に 1回だけ）
};
export const LETTER8C_KEYS = [1, 2, 3];
export const LETTER8C_SIDE = [1, 2]; // より道の 手紙
export const LETTER8C_FORT = 3; // ようさい 5階の まほうの じょうの とびらの 手紙
export const POCO_LETTER8C = 'c8c_poco_letter'; // 大事な物「ポコの手紙」（鉄の ポストに 入れると なくなる）


export const PAST_FIELD_ID = 'overworld_past'; // 千年前の ミドリナ地方（第6章）
export const NOW_FIELD_ID = 'overworld'; // 今の ミドリナ地方
export const c8cMapId = (n, now = false) => `c8c_fort_${n}f${now ? '_now' : ''}`;
export const C8C_FLOORS = 8;
export const C8C_NOW_FLOORS = 7; // 今の がわ（森に おちた ようさいの 残がい）が ある 階。8階（上の かんぱん）は 千年前だけ
export const C8C_REST = [4, 7]; // 休み所（いずみ）の ある 階
export const C8C_BOSS_FLOOR = 8;
export const C8C_KAMEK_FLOOR = 4; // マジカメックが 待つ 階（Step 5 の さいご）



export const ENTRANCE8C = { x: 116, y: 33 };

export const WRECK8C = [[114, 32], [115, 32], [117, 32], [118, 32], [115, 33], [117, 33], [113, 33]];
