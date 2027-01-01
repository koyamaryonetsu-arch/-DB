import { playRun } from '../test/famdun-play.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
const [n,sk,v,seed]=process.argv.slice(2).map(Number),R=FD_ROOM.futa;let k0=0;
await playRun(seed,n,{star:5,skill:sk,speed:v,lv:177,rooms:['sync'],maxMin:3,on:async(p,k,ph)=>{const st=p.run.st;if(ph==='sync'){st.ph='done';return;}if(ph==='chase'&&st.ku?.l){k0||=k;if((k-k0)%5===0&&k-k0<400)console.log(((k-k0)/20).toFixed(2),st.ku.l.map(w=>`${w.id} ${w.held?'HELD':w.ph} ${(w.x-R.x).toFixed(1)},${(w.y-R.y).toFixed(1)} t${Math.round(w.t)} c${Math.round(w.cool||0)}`).join(' | '),p.bots.map(b=>`${(b.s.x-R.x).toFixed(1)},${(b.s.y-R.y).toFixed(1)}`).join(' '));}else if(k0)p.run.hall={ph:'chest'};}});process.exit(0);
