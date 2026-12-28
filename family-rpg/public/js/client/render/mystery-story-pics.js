// 名探偵「1本の物語」の 絵の 入口
//   体の 絵 drawClue(ctx, 'body', w, h) の 触る 所は partSpot('pose'|'hat'|'hand', w, h) → [x, y, r]
//   札の 小さい 絵 drawCard(ctx, 札, w, h, done 0|1)・推理ショーの 人 drawCast(ctx, [人id…], w, h, { focus, mood })（後ろは すきとおる）
//   場面の 絵の うち、hallam 朝の 広間・alone 犯人が 分かった 時・fin 「おわり」。drawClue の match は、形合わせに 当たった 時の 虫めがね
//   drawRoom(ctx, 部屋, w, h, { people, ms })・roomSpot(部屋, 物か人, w, h, people) → [x, y, r]・drawClue(ctx, 札, w, h, 段)・clueSteps(札)・drawPic(ctx, 絵, w, h, ms, { pad })・drawFit(ctx, 形, w, h)
export { drawRoom, roomSpot, roomItems } from './mystery-story-rooms.js';
export { drawClue, drawFit, clueSteps, partSpot } from './mystery-story-clues.js';
export { drawPic, PIC_IDS } from './mystery-story-scenes.js';
export { drawCard, drawCast, CARD2, TALK, CLUE_IDS } from './mystery-story-cards.js'; // 「話」の 札の 絵（TALK）は、ここで drawClue の 表に 入る
