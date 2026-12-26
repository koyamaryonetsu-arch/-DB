import { playRun, walk } from '../test/famdun-play.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
const R=FD_ROOM.kuro;
// 逃げる 人: 主から 離れ、広い 方へ 回る。疲れたら さわる
export const dodge=(p,b,o,v)=>{const s=b.s;if(p.run.st.diz?.[s.id]>0)return;if(o.ph==='tired')return walk(p.world,b,o.x,o.y,v);if(o.ph!=='rush')return walk(p.world,b,R.x+R.w/2,R.y+R.h/2,v);
 let best=null;for(let i=0;i<16;i++){const a=i/16*6.283,x=s.x+Math.cos(a)*3,y=s.y+Math.sin(a)*3;const out=Math.max(0,R.x+2-x,x-(R.x+R.w-2),R.y+3-y,y-(R.y+R.h-2));let m=9;for(const f of [.33,.66,1])m=Math.min(m,Math.hypot(s.x+Math.cos(a)*3*f-o.x,s.y+Math.sin(a)*3*f-o.y)-f*0);const sc=m-out*2;if(!best||sc>best.sc)best={sc,x,y};}walk(p.world,b,best.x,best.y,v);};
for (const v of [6,5.4]) for (const [n,shutN] of [[1,0],[2,1],[4,3]]) for(const sd of [1,2,3]){let b0=null,t0=0,fails=0,mx=0,end='-';
await playRun(500+sd*10+n,n,{star:4,skill:.9,speed:v,rooms:['tomare'],maxMin:7,on:async(p,k,ph)=>{const st=p.run.st;if(st.life<3)fails++;st.life=3;if(ph==='chase'&&st.ku){if(!b0){b0=p.bots[0];t0=k;p.bots.slice(1).forEach(b=>{b.s.hidden=true;b.gone=true;});p.live=()=>[b0];}
 for(const b of p.bots)b.gone=true;mx=Math.max(mx,st.ku.hit);if(k%1===0){dodge(p,b0,st.ku,v);}b0.gone=false;}
 if(ph==='fight'&&end==='-'){end=((k-t0)/20).toFixed(0);p.run.hall={ph:'chest'};}}});console.log(`v${v} ${n}人 閉${n-1} 種${sd} 秒 ${end} hit ${mx} おそわれ ${fails}`);}
process.exit(0);
