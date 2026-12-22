







export const HOUSE_ROWS = [
'WWWWWWWWWWWWWWWW',
'WkkS_O_x__W___pW',
'W_________W____W',
'W__tt_____D____W',
'W__tt_____W____W',
'W_________WWWWWW',
'W______________W',
'W_____________OW',
'W______________W',
'WWWWWWWEEWWWWWWW',
];
export const HOUSE_POS = {
arrive: { x: 7, y: 8 }, // 港から 入って 着く 所
exit: [{ x: 7, y: 9 }, { x: 8, y: 9 }],
orca: { x: 5, y: 5 }, // オルカじいさん
pump: { x: 14, y: 1 }, // 古い ポンプ（より道。設備屋の いらい）
plans: { x: 3, y: 3 }, // 船の 図面の 机
};



export const PIER12A = { x: 43, y: 32, w: 8, h: 11 };
export const SEA_POS12A = {
hut: { x: 47, y: 34 }, // 工房の 絵（足もと。3×2マスを ふさぐ）
door: { x: 47, y: 35 }, // 工房の 戸（ふむと 中へ）
back: { x: 47, y: 36 }, // 工房から 出て 立つ 所
ship: { x: 47, y: 41 }, // 船台の 船（足もと。3×2マスを ふさぐ）
orca: { x: 45, y: 39 }, // 材料が そろった あと 船の 横で 待つ じいさん
stand: { x: 47, y: 38 }, // 進水式で 立つ 所
bottle: { x: 24, y: 42 }, // 港長の 家の 前（びんの 手紙を 読む 所）
float: { x: 52, y: 38 }, // 船出の あと 海に うかぶ 船
};



export const FOREST_ROWS = [
'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
'TTTTTTTTPPPPPPPPPPPPTTTTTTTT',
'TTTTTTPP,,,,,,,,,,,,PPTTTTTT',
'TTTTTP,,,,,,,,,,,,,,,,PTTTTT',
'TTTTP,,,,,,,,,,,,,,,,,,PTTTT',
'TTTTP,,,,,,,,,,,,,,,,,,PTTTT',
'TTTTP,,,,,,,,,,,,,,,,,,PTTTT',
'TTTTTP,,,,,,,..,,,,,,,PTTTTT',
'TTTTTTPPPP,,....,,PPPPTTTTTT',
'TTTTTTTTTT,......,TTTTTTTTTT',
'TTPPPTTTTT..."...TTTTTPPPTTT',
'TP..cPTTTT.......TTTTP.c..PT',
'TP....TTT.........TTP.....PT',
'TP...."............"......PT',
'TP.......~~~..............PT',
'TTP......~~~......R.......PT',
'TTTP..R..........TT......PTT',
'TTTTPP.....TT....TTT..PPPTTT',
'TTTTTTPP...TT.........PTTTTT',
'TTTTTTTTP.......""..PTTTTTTT',
'TTTTTTTTTP..........PTTTTTTT',
'TTTTTTTTTTP........PTTTTTTTT',
'TTTTTTTTTTTTT.EE.TTTTTTTTTTT',
'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];
export const FOREST_POS = {
arrive: { x: 14, y: 21 }, // 世界地図から 来て 着く 所
exit: [{ x: 14, y: 22 }, { x: 15, y: 22 }],
tree: { x: 14, y: 4 }, // 横たわる 大木（絵の 足もと。3×2マス）
elder: { x: 14, y: 6 }, // 森の 長老（しかの 絵）
scene: { x: 10, y: 8, w: 8, h: 2 }, // 広場の 入口（長老の 場面）
};





export const WRECK1_ROWS = [
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqWW___ss_____ssss_____WWqqqq',
'qqW___<<_ss____ssss____c__WWqq',
'qW_____ss______________O___Wqq',
'qW___ss____xx______ss______>Wq',
'qW___ss____xx_____sss______>Wq',
'qW_______________sss__O____Wqq',
'qqW__c_____ss_____________WWqq',
'qqqWW______ss___________WWqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
];

export const WRECK2_ROWS = [
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqWW__c__W___xW______cWWqqqqq',
'qq________W____W_________WWqqq',
'qW__WW_WWWW____W___WWW_WW__Wqq',
'qW<<__________B___________>Wqq',
'qW<<___________W__________>Wqq',
'qW__WW_WWWW____W___WWW_WW__Wqq',
'qq________W____W_________WWqqq',
'qqqWW__O__W_x__W__ss____WWqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
];

export const WRECK3_ROWS = [
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqWW_____xx____xx___c_WWqqqqq',
'qqW_______xx____xx_______WWqqq',
'qW_____________________xx__Wqq',
'qW_____xx____xx____xx__xx_<Wqq',
'qW_____xx____xx____xx_____<Wqq',
'qWWWWBWWWWWWWWWWWWWWWWWWWWWWqq',
'qqW_________ss_________>>_WWqq',
'qqqWW__c____ss__x______>>WWqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
];

export const WRECK4_ROWS = [
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqWW___________________WWqqqq',
'qqW_______________________WWqq',
'qW____________________ss___Wqq',
'qW_________________sss_____<Wq',
'qW__________________s______<Wq',
'qW___O____________________Wqqq',
'qqW_x__________________c__Wqqq',
'qqqWW___________________WWqqqq',
'qqqqqWWWWWWWWWWWWWWWWWWWqqqqqq',
'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
];
export const WRECK_ROWS = [WRECK1_ROWS, WRECK2_ROWS, WRECK3_ROWS, WRECK4_ROWS];

export const WRECK_POS = [
{ up: [{ x: 6, y: 3 }, { x: 7, y: 3 }], down: [{ x: 27, y: 5 }, { x: 27, y: 6 }], arrive: { x: 6, y: 4 }, back: { x: 25, y: 5 } },
{ up: [{ x: 2, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 6 }, { x: 3, y: 6 }], down: [{ x: 26, y: 5 }, { x: 26, y: 6 }], arrive: { x: 5, y: 5 }, back: { x: 24, y: 5 },
barrel: { x: 14, y: 5, to: { x: 14, y: 4 }, mark: 'bar1' } },
{ up: [{ x: 26, y: 5 }, { x: 26, y: 6 }], down: [{ x: 23, y: 8 }, { x: 24, y: 8 }, { x: 23, y: 9 }, { x: 24, y: 9 }], arrive: { x: 25, y: 5 }, back: { x: 21, y: 8 },
barrel: { x: 5, y: 7, to: { x: 3, y: 8 }, mark: 'bar2' } },
{ up: [{ x: 27, y: 5 }, { x: 27, y: 6 }], down: [], arrive: { x: 25, y: 5 }, back: null,
anchor: { x: 9, y: 4 }, nails: { x: 12, y: 3 }, scene: { x: 14, y: 3, w: 3, h: 6 } },
];

export const DESERT_POS12A = { bow: { x: 92, y: 71 }, hatch: { x: 92, y: 72 }, back: { x: 92, y: 73 } };



export const ISLE_ROWS = [
'                              ',
'      %%%%%%%%%%%%%%%%%%      ',
'    %%:::....::::....::%%     ',
'   %%:::::..::T:::......%%    ',
'  %%:::.w.........::::...%%   ',
'  %:::....TT....::::.c...::%  ',
'  %::.....TT.....:::.....::%  ',
' %%.....::::.........T....:%% ',
' %c....:::::.........:::...w% ',
' %%.......::...:::.........%% ',
'  %::.....T.....::::.....::%  ',
'  %%:::.........:::....:::%%  ',
'   %%...::::.......w...::%%   ',
'    %%%.....::::........%     ',
'      %%%%%%.DD.%%%%%%%%%     ',
'           %%DD%%             ',
'                              ',
];
export const ISLE_POS = {
arrive: { x: 13, y: 13 }, // 月の都から 来て 着く 所
dock: [{ x: 13, y: 15 }, { x: 14, y: 15 }],
cotton: [{ x: 8, y: 4 }, { x: 27, y: 8 }, { x: 19, y: 12 }], // 月の わた 3つ（C12A_COTTON の じゅん）
};

export const CITY_POS12A = { weaver1: { x: 4, y: 38 }, weaver2: { x: 6, y: 38 }, loom: { x: 5, y: 40 }, dock: { x: 1, y: 39 }, back: { x: 2, y: 39 } };

export const HILL_POS12A = { scene: { x: 56, y: 80, w: 11, h: 6 }, bridge: { x: 63, y: 78 }, look: { x: 63, y: 70 } };
export const WOODS_POS12A = { gate: { x: 96, y: 10 }, back: { x: 96, y: 11 } };
