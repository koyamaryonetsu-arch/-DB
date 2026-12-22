










export const PART4_C12A_OPEN = true;


export const C12A_ACT0 = 'c11_act4';


export const C12A = {
start: 'c12a_start', // 星見の丘・星の橋で 雲が ひらいた（題の 画面を 見た。幕が 始まった … 場面 0）
letter: 'c12a_letter', // カモメ港の 港長ガモンの 所で、びんの 手紙を 読んだ（場面 1）
orca: 'c12a_orca', // 船大工の オルカじいさんに 材料 3つを たのまれた（場面 2）
parts: 'c12a_parts', // 材料 3つが そろった（場面 3 の さいご）
octo: 'c12a_octo', // 進水式の ボスに 勝った（場面 4）
act1: 'c12_act1', // 第1幕 クリア（場面 5）
};

export const C12A_LINE = [C12A.start, C12A.letter, C12A.orca, C12A.parts, C12A.octo, C12A.act1];

export const C12A_PARTS = { wood: 'c12a_wood', anchor: 'c12a_anchor', sail: 'c12a_sail' };

export const C12A_POCKET = 'c12a_pocket';


export const PART4_TITLE = 'まだ見ぬ大陸 ― 四つの王国';
export const C12_CHAPTER_TITLE = '海の向こうへ';
export const C12A_ACT_TITLE = '流れついた手紙';



export const C12A_PORT = 'sea'; // カモメ港の ある マップ（maps/sea.js の PORT）
export const C12A_GAMON = 'harbor_master'; // 港長ガモンの NPC の id（目標の 行き先）



export const C12A_REGION = 7;

export const C12A_MON_PREFIX = 'c12a_';



export const C12A_SHOP_OPEN = C12A.start;
export const C12A_SHOP_RANK = 17;



export const C12A_TRACKS = {
open: 'c12_title', // 雲が ひらく・題の 画面（場面 0。F班「雲が開く日」）
letter: 'c12_port', // カモメ港（第4部の 間）・工房（場面 1・2・4 の 前。F班「船大工の港町」）
forest: 'forest', // ミドリナの 森の おく（3a。今 ある ささやきの森の 曲）
wreck: 'c12_ship_dungeon', // 砂に うもれた 大昔の 船（3b。深さで 楽器が ふえる）
cotton: 'c11b_back', // 月の わたの 島（3c。今 ある 月の都の うら通りの 曲）
pocket: 'c12_pocket', // ポケット団（中ボス・名のり。第4部で なんども 出る）
octo: 'c12_boss', // 大ダコ（ボス）
launch: 'c12_launch', // 船出の 日・海の 向こうへ（場面 5）
};
export const C12A_TRACK_IDS = Object.values(C12A_TRACKS);



export const C12A_BATTLE_B = { elder: 'c12a_elder', pocket: 'c12a_pocket', octopus: 'c12a_octopus' };

export const C12A_TRACKS_B = { elder: undefined, pocket: C12A_TRACKS.pocket, octopus: C12A_TRACKS.octo };

export const C12A_BG_B = { forest: 'c12a_forest', ship: 'c12a_ship', isle: 'c12a_isle', port: 'c12a_port' };
