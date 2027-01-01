import { crew, sceneOf, tick } from '../test/famdun-play.js';
import { startFdRun, putAt } from '../public/js/shared/world/family-dungeon.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
// 1人は 画面を 閉じて 立つ。もう 1人は 切れずに 門の すみで じっと（鬼が どちらへ 行くか・ハートが いつ へるか）
for (const [room,key] of [['oni','on'],['yoru','yo']]) for (const sd of [1,2,3]) { const {world,bots}=await crew(600+sd,2,167),st=startFdRun(world,bots.map(b=>b.s),'chase',4).st; st.list=[room,'sync','quiz'];st.room=room;bots.forEach((b,i)=>putAt(world,b.s,b.s.map,FD_ROOM[room],i));for(let i=0;i<100&&!st[key];i++)await tick(world,bots);
 for(const b of bots)b.s.hidden=true; let L=st.life;const at=[];for(let k=0;k<2400&&st.ph==='play'&&!at.done;k++){await tick(world,bots);if(st.life<L){L=st.life;at.push((k/20).toFixed(0));}}console.log(room,'2人とも 閉じて いる: ハートが へった 秒',at.join(' ')||'なし','ハート',st.life,st.ph);}
process.exit(0);
