










export const PART4_C12B_OPEN = true;


export const C12B_ACT0 = 'c12_act1';


export const C12B = {
start: 'c12b_start', // カモメ港の さん橋から 家族の 船で 船出（題の 画面を 見た。場面 0）
keeper: 'c12b_keeper', // 灯台の 小島の 灯台もりに 話を 聞いた（場面 2）
necklace: 'c12b_necklace', // 人魚の 岩場で「あわの首かざり」を もらった（場面 3）
eels: 'c12b_eels', // 館の とちゅうの 中ボスに 勝った（場面 4）
uzura: 'c12b_uzura', // 館の いちばん おくの ボスに 勝った（場面 5）
voice: 'c12b_voice', // 人魚の 岩場で 声が もどり、大うずの 帯が しずまった（場面 6）
act2: 'c12_act2', // 大陸の しおさいの 港に 着いた（場面 7・第2幕 クリア）
};
export const C12B_LINE = [C12B.start, C12B.keeper, C12B.necklace, C12B.eels, C12B.uzura, C12B.voice, C12B.act2];

export const C12B_GANG = 'c12b_gang';


export const C12B_ACT_TITLE = '大うずの帯';


export const C12B_REGION = 7; // 第4部の 魔物（第1幕と 同じ 地方）
export const C12B_MON_PREFIX = 'c12b_';


export const C12B_BATTLE = { eels: 'c12b_eels', uzura: 'c12b_uzura' };

export const C12B_TABLE = { sea: 't12b_sea', shell: 't12b_shell' };


export const C12B_SHOP_OPEN = C12B.act2;
export const C12B_SHOP = { arms: 'c12b_town_arms', tools: 'c12b_town_tools' };



export const C12B_TRACKS = {
open: 'c12_launch', // 船出・題の 画面（場面 0。第1幕 F班「海の向こうへ」）
sea: 'c12_sea', // 大うずの 海（船。F班「白いうずの海」）
light: 'c7s_light', // 灯台の 小島（今 ある 灯台の 曲）
reef: 'c10b_night', // 人魚の 岩場（声が もどる 前。今 ある しずかな 夜の 湖の 曲）
song: 'c12_mermaid', // 人魚の 歌（場面 6・お仕事いらい 47。F班「もどってきた歌声」。くり返さない）
gang: 'c12_pocket', // ポケット団（場面 3'）
shell: 'c12_shell', // うず巻き貝の 館（深さで 楽器が ふえる。F班「うず巻き貝の館」）
eels: 'c12_eels', // 中ボス（F班「にょろにょろ二重奏」）
uzura: 'c12_uzura', // ボス（F班「しおからい高笑い」）
town: 'c12_shiosai', // しおさいの 港（F班「しおさいの港」）
};
export const C12B_TRACK_IDS = [...new Set(Object.values(C12B_TRACKS))];


export const C12B_BATTLE_B = { eels: C12B_BATTLE.eels, uzura: C12B_BATTLE.uzura };
export const C12B_TABLE_B = { sea: C12B_TABLE.sea, shell: C12B_TABLE.shell };

export const C12B_TRACKS_B = { eels: C12B_TRACKS.eels, uzura: C12B_TRACKS.uzura };

export const C12B_BG_B = { sea: 'c12b_ocean', shell: 'c12b_conch', hall: 'c12b_hall' };


export const C12B_LV = { field: 129, eels: 130, uzura: 131 };
