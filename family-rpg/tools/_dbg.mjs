import { crew, tick, sceneOf } from '../test/famdun-play.js';
import { startFdRun, putAt } from '../public/js/shared/world/family-dungeon.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
const { world, bots } = await crew(32, 3, 177), run = startFdRun(world, bots.map((b) => b.s), 'chase', 5); run.st.list=['michi','sync','quiz'];run.st.room='michi'; bots.forEach((b,i)=>putAt(world,b.s,b.s.map,FD_ROOM.michi,i));
for (let i=0;i<100&&!run.st.mi;i++) await tick(world,bots); const o=run.st.mi; const id=o.who, a=bots.find(b=>b.s.id===id); world.disconnect(a.s,a.s.conn); const live=bots.filter(b=>b!==a);
await tick(world,live,2); const b=live.find(x=>x.s.id===o.who); console.log('2nd',b.s.id); world.disconnect(b.s,b.s.conn); const c=live.find(x=>x!==b);
for (let i=0;i<400;i++){ await tick(world,[c]); if(i<3||i%100===0) console.log(i,o.who,o.solo,o.left,run.st.ph,run.st.fresh,run.st.life,c.s.map,c.s.x,c.s.y,c.s.busy,world.qvScenes?.size,sceneOf(world,c)?.people.length,run.st.mi===o); }
process.exit(0)
