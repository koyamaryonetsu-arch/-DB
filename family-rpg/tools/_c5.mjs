// 部屋・追いかけだけ（戦いの 前で 止める）
import { playRun } from '../test/famdun-play.js';
import { FT, KZ, MI } from '../public/js/shared/world/qv-scenes-fd-storm.js'; for (const q of (process.env.FT||'').split(',').filter(Boolean)) { const [k,v]=q.split(':'); for (const T of [FT,KZ,MI]) if (k in T) T[k]=+v; }
const [N,P,S,ROOM='sync']=process.argv.slice(2);
for (const skill of S.split(',').map(Number)) for (const n of P.split(',').map(Number)) { const t=[],f=[]; for (let i=0;i<+N;i++){ let a=0,b=0,miss=0,life=9; const want=ROOM==='sync'?'chase':ROOM; await playRun(700+i*31+n,n,{star:5,skill,speed:+process.env.V||4.6,lv:177,rooms:[ROOM],maxMin:6,on:async(p,k,ph)=>{ const st=p.run.st; if(ROOM==='sync'&&ph==='sync') st.ph='done'; if(ph===want){a||=k; if(st.life<life&&life<9) miss++; st.life=2; life=2; b=k;} else if(a) p.run.hall={ph:'chest'}; }}); t.push(Math.round((b-a)/20)); f.push(miss);} console.log(ROOM,skill,n+'人','秒',t.join(' '),'失敗',f.join(' ')); }
process.exit(0);
