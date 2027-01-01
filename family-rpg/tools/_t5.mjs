// 部屋ごとの 時間と 失敗（しらべ物用）
import { playRun } from '../test/famdun-play.js';
const [N,P,S]=process.argv.slice(2);
for (const skill of S.split(',').map(Number)) for (const n of P.split(',').map(Number)) { const A={}; let win=0; const sec=[]; const fl={};
 for (let i=0;i<+N;i++){ const r=await playRun(500+i*31+n+(+process.env.SEED||0),n,{lv:+process.env.LV||177,star:+process.env.STAR||5,skill,speed:+process.env.V||4.6,rooms:process.env.ROOMS?.split(',')||null,maxMin:12}); win+=r.ok; sec.push(r.sec); r.log.forEach(([p,t],j)=>{ if(r.log[j+1]) (A[p]||=[]).push(r.log[j+1][1]-t); }); for(const x of r.lost) fl[x]=(fl[x]||0)+1; if(!r.ok&&!r.over){ fl.stuck=(fl.stuck||0)+1; console.log("STUCK",n,i,JSON.stringify(r.log.slice(-6))); } }
 console.log(skill,n+'人',`勝ち${win}/${N}`,'秒',sec.join(' '),JSON.stringify(Object.fromEntries(Object.entries(A).filter(([k])=>k!=='done').map(([k,l])=>[k,l.join(' ')]))),JSON.stringify(fl)); }
process.exit(0);
