import { playRun } from '../test/famdun-play.js';
for (const [n,shutN] of [[1,0],[2,1],[2,0],[4,3]]) for(const sd of [1,2,3]){let shut=false,t0=0,fails=0,L=3,mx=0,end='-';
await playRun(500+sd*10+n,n,{star:4,skill:.9,speed:6,rooms:['tomare'],maxMin:8,on:async(p,k,ph)=>{const st=p.run.st;if(st.life<3)fails++;st.life=3;if(ph==='chase'&&st.ku){if(!shut){shut=true;t0=k;p.bots.slice(n-shutN).forEach(b=>{b.s.hidden=true;b.gone=true;});}mx=Math.max(mx,st.ku.hit);}if(ph==='fight'&&end==='-'){end=((k-t0)/20).toFixed(0);p.run.hall={ph:'chest'};}}});console.log(`${n}人 閉${shutN} 種${sd} つかまえた秒 ${end} hit ${mx} おそわれ ${fails}`);}
process.exit(0);
