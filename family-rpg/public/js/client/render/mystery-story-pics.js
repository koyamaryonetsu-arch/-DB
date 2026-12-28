// 名探偵「1本の物語」の 絵の 入口
//   体の 絵 drawClue(ctx, 'body', w, h) の 触る 所は partSpot('pose'|'hat'|'hand', w, h) → [x, y, r]
//   drawRoom(ctx, 部屋, w, h, { people, ms })・roomSpot(部屋, 物か人, w, h, people) → [x, y, r]・drawClue(ctx, 札, w, h, 段)・clueSteps(札)・drawPic(ctx, 絵, w, h, ms, { pad })・drawFit(ctx, 形, w, h)
export { drawRoom, roomSpot, roomItems } from './mystery-story-rooms.js';
export { drawClue, drawFit, clueSteps, partSpot, CLUE_IDS } from './mystery-story-clues.js';
export { drawPic, PIC_IDS } from './mystery-story-scenes.js';
