// 横から見る 冒険（client/famact.js）の ★4・★5 の ボスの こまかい 絵。mon-fine.js の paintMon・monBox から 読む（図鑑・戦いには 出ない）
//   kairyu … 嵐の海竜 ネブラス。コマ 0 口を ひらく（ほえる・かみつく・なぎはらう）・1 口を とじる（頭が 橋に 乗って いる）・2 目を とじる（たおれた）
//   shou … 黒翼の将 ガルザード（コマは 下の WEAPON の 所）
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）。左を 向く
import { M6, shape, at, curve, batWing, mirror, gem6, scales, spike, fang, mix, mouthIn, tongue } from './mon-fine-kit.js';
import { tube } from './mon-fine-rig.js';
import { front } from './mon-fine-dragon.js';

const flat=(c)=>M6([c,c,c,c,c,c],c);
const smooth=(l,n=4)=>shape(l,n);
// 体に そって 横むきの ウロコの すじ・腹の 板
function along(P,u){const f=u*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),k=f-i,a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{p:[mix(a[0],b[0],k),mix(a[1],b[1],k)],t:[(b[0]-a[0])/L,(b[1]-a[1])/L],n:[-(b[1]-a[1])/L,(b[0]-a[0])/L]};}
const rad=(R,u)=>{const f=u*(R.length-1),i=Math.min(R.length-2,Math.floor(f));return mix(R[i],R[i+1],f-i);};
function skin(cv,q,o={}){ // ウロコ: 体の 向きに そって 半月を ならべる
  let j=0;for(let u=0.01;u<0.99;u+=(o.gap||5.4)/ (q.len||(q.len=q.P.reduce((s,p,i)=>i?s+Math.hypot(p[0]-q.P[i-1][0],p[1]-q.P[i-1][1]):0,0))),j++){const a=along(q.P,u),r=rad(q.R,u);for(let v=-0.95+(j%2)*0.14;v<0.95;v+=0.28){if(o.side&&v*o.side>0.3)continue;const c=[a.p[0]+a.n[0]*v*r,a.p[1]+a.n[1]*v*r],w=r*0.13,h=(o.gap||5.4)*0.5;cv.crease([[c[0]-a.n[0]*w-a.t[0]*h*.2,c[1]-a.n[1]*w-a.t[1]*h*.2],[c[0]+a.t[0]*h,c[1]+a.t[1]*h],[c[0]+a.n[0]*w-a.t[0]*h*.2,c[1]+a.n[1]*w-a.t[1]*h*.2]],0.34,-0.24,{parts:[q.id]});}}
}
function belly(cv,q,m,side,u0,u1,st){const up=[],dn=[];for(let i=0;i<=24;i++){const u=mix(u0,u1,i/24),a=along(q.P,u),r=rad(q.R,u);up.push([a.p[0]+a.n[0]*r*side*0.34,a.p[1]+a.n[1]*r*side*0.34]);dn.unshift([a.p[0]+a.n[0]*r*side*1.05,a.p[1]+a.n[1]*r*side*1.05]);}
  cv.part({ol:'soft',clip:q.id,cast:false});const id=cv.cur;cv.poly([...up,...dn],m,{n:'sphere',cx:0.8});
  for(let u=u0+0.01;u<u1;u+=st){const a=along(q.P,u),r=rad(q.R,u),p=(v,d=0)=>[a.p[0]+a.n[0]*r*side*v+a.t[0]*d,a.p[1]+a.n[1]*r*side*v+a.t[1]*d];cv.crease([p(.34),p(.7,-1.6),p(1.05)],0.6,-0.42,{parts:[id]});cv.crease([p(.34,1.1),p(.7,-.5),p(1.05,1.1)],0.4,0.24,{parts:[id]});}}
// 背びれ: とげと まく
function sail(cv,q,side,u0,u1,n,L,web,bn){const T=[];for(let i=0;i<=n;i++){const u=mix(u0,u1,i/n),a=along(q.P,u),r=rad(q.R,u),l=L*Math.sin(Math.PI*(0.14+0.8*(i/n)))*(i%2?0.82:1);const b=[a.p[0]+a.n[0]*r*side*0.8,a.p[1]+a.n[1]*r*side*0.8];T.push([b,[b[0]+(a.n[0]*side-a.t[0]*0.7)*l,b[1]+(a.n[1]*side-a.t[1]*0.7)*l]]);}
  for(let i=0;i<n;i++){const [a,b]=T[i],[c,d]=T[i+1],m=[mix(mix(b[0],d[0],.5),mix(a[0],c[0],.5),.34),mix(mix(b[1],d[1],.5),mix(a[1],c[1],.5),.34)];cv.part({ol:'line',cast:true});cv.poly([a,b,m,d,c],web,{n:'sphere',cx:0.6});}
  for(const [a,b] of T){cv.part({ol:'line',cast:true});cv.lock(a,[mix(a[0],b[0],.5),mix(a[1],b[1],.5)],b,2,0.14,bn,{seg:7,ease:1.2,lw:.9});}}

// ───── ★4 嵐の海竜 ─────
const SEA=M6(['#080f24','#10203e','#1b3558','#2c527a','#5584a6','#b6dbe6'],'#04081a'),SEA2=M6(['#060b1c','#0c182f','#152843','#213c5c','#3a5d7e','#6d93ae'],'#040716');
const BEL=M6(['#4c4a5c','#77768a','#a3a3b2','#cbcad0','#e9e8e6','#ffffff'],'#262536'),SAIL=M6(['#2c0f3e','#4c1a5c','#7a2a78','#b04488','#e07aa0','#ffd0d8'],'#1a0828'),OLD=M6(['#4a3f4c','#7e7272','#b1a698','#dcd2ba','#f4edda','#ffffff'],'#221a28',[-0.4,-0.1,0.2,0.56,0.9]);
const GLOW=flat('#fff3a0'),HOT=flat('#ffb428'),NIGHT=flat('#05060f');
function kairyu(cv,S){const f=S.f;
  // うしろの とぐろ
  const c0=tube(cv,[[-88,14],[-92,-22],[-66,-44],[-34,-34],[-26,14]],[14,14,14,13,13],SEA2,{n:8});skin(cv,c0,{gap:6});sail(cv,c0,-1,0.12,0.9,9,17,SAIL,OLD);
  // 尾
  const t=tube(cv,[[126,14],[131,-26],[121,-58],[128,-84]],[12,10,7,3.4],SEA2,{n:7});skin(cv,t,{gap:6});
  {const p=[128,-82];
   const A=[-2.6,-2.05,-1.5,-0.95,-0.45].map((a,i)=>[p[0]+Math.cos(a)*[30,42,48,40,28][i],p[1]+Math.sin(a)*[30,42,48,40,28][i]]);cv.part({ol:'line'});const l=[[p[0]-3,p[1]+4]];A.forEach((q,i)=>{l.push(q);if(A[i+1])l.push([mix(mix(q[0],A[i+1][0],.5),p[0],.32),mix(mix(q[1],A[i+1][1],.5),p[1],.32)]);});l.push([p[0]+3,p[1]+4]);cv.poly(l,SAIL,{n:'sphere',cx:.6});for(const q of A){cv.part({ol:'soft',cast:true});cv.lock(p,[mix(p[0],q[0],.5),mix(p[1],q[1],.5)],q,2.2,.14,OLD,{seg:7,ease:1.2,lw:.9});}}
  // くび（うしろから 前へ せまる）
  const n=tube(cv,[[44,16],[64,-20],[66,-62],[40,-98],[4,-118],[-22,-122]],[30,29,25,21,18,16],SEA,{n:9});sail(cv,n,1,0.06,0.88,12,30,SAIL,OLD);
  // もう 一度 体（ひれの 手前）
  const m=tube(cv,[[44,16],[64,-20],[66,-62],[40,-98],[4,-118],[-22,-122]],[30,29,25,21,18,16],SEA,{n:9});skin(cv,m,{gap:6.4,side:-1});belly(cv,m,BEL,-1,0,0.95,0.034);
  // でんきの すじ（わき腹の 光る 所）
  for(let i=0;i<8;i++){const u=0.1+i*0.1,a=along(m.P,u),r=rad(m.R,u),p=[a.p[0]+a.n[0]*r*.3,a.p[1]+a.n[1]*r*.3],w=r*.2;cv.part({ol:'soft',cast:false});cv.poly([[p[0]-a.t[0]*w,p[1]-a.t[1]*w],[p[0]+a.n[0]*w*.5,p[1]+a.n[1]*w*.5],[p[0]+a.t[0]*w,p[1]+a.t[1]*w],[p[0]-a.n[0]*w*.5,p[1]-a.n[1]*w*.5]],GLOW,{n:[0,0]});cv.glaze(p[0],p[1],w*1.9,w*1.9,'#6fe6ff',.34);}
  // きず
  for(const [u,v] of [[.5,-.5],[.54,-.44],[.58,-.5]]){const a=along(m.P,u),r=rad(m.R,u);cv.crease([[a.p[0]+a.n[0]*r*(v-.3),a.p[1]+a.n[1]*r*(v-.3)],[a.p[0]+a.n[0]*r*(v+.2),a.p[1]+a.n[1]*r*(v+.2)]],1.1,.5,{parts:[m.id]});}
  head(cv,at(-42,-122,-.06,1.62),f===1?.34:f===2?.2:0,f===2);
}
// jaw … 口を とじる 角・shut … 目を とじる
function head(cv,T,jaw,shut){const s=T.s,P=l=>T.all(l),J=([x,y])=>{const k=jaw*Math.max(0,Math.min(1,(y-1)/9)),a=x-9,b=y-5;return[9+a*Math.cos(k)-b*Math.sin(k),5+a*Math.sin(k)+b*Math.cos(k)];},Q=l=>T.all(l.map(J));
  // うしろの つの・えらの ひれ
  for(const [a,b,c,r] of [[[9,-9],[24,-24],[46,-27],4.2],[[12,-2],[28,-10],[43,-5],3.2],[[3,-11],[10,-27],[27,-39],3.4]]){cv.part({ol:'line',cast:true});cv.lock(T(a),T(b),T(c),r*s,.12,OLD,{seg:12,ease:1.1,lw:.95});const id=cv.cur;for(const k of [.2,.34,.48]){const p=[mix(a[0],b[0],k*1.6),mix(a[1],b[1],k*1.6)];cv.crease([T([p[0]-1,p[1]-4]),T([p[0]+1.4,p[1]+4])],.6,-.4,{parts:[id]});}}
  {cv.part({ol:'line',cast:true});cv.poly(P([[8,0],[30,2],[20,7],[31,15],[18,15],[22,26],[8,17]]),SAIL,{n:'sphere',cx:.6});for(const q of [[30,2],[31,15],[22,26]]){cv.part({ol:'soft',cast:false});cv.lock(T([8,7]),T([mix(8,q[0],.5),mix(7,q[1],.5)]),T(q),1.3*s,.2,OLD,{seg:6,ease:1.2,lw:.9});}}
  // 下あご
  cv.part({ol:'line',cast:true});cv.poly(smooth(Q([[12,2],[13,10],[4,19],[-10,26],[-25,31],[-33,30],[-32,26],[-20,20],[-6,12],[2,5]])),SEA,{n:'sphere'});const jw=cv.cur;scales(cv,jw,...T([-32,8]),...T([14,32]),{gap:5,h:3.8,d:.2});
  cv.part({ol:'soft',clip:jw,cast:false});cv.poly(smooth(Q([[8,16],[-8,25],[-26,32],[-34,32],[-26,28],[-10,22],[4,13]])),BEL,{n:'sphere'});
  // 口の なか
  cv.part({ol:'none',cast:false});cv.poly(smooth(Q([[8,1],[7,8],[0,13],[-14,20],[-28,26],[-24,16],[-28,6],[-16,1]])),mouthIn,{n:[0,0]});const mo=cv.cur;
  cv.glaze(...T([-6,8]),15*s,9*s,'#7fe9ff',.75,{parts:[mo]});cv.glaze(...T([-2,7]),8*s,5*s,'#ffffff',.85,{parts:[mo]});
  cv.part({ol:'soft',cast:false});cv.lock(T(J([0,11])),T(J([-12,13])),T(J([-24,19])),2.6*s,.3,tongue,{seg:8,ease:1.2});
  for(const [x,y,h] of [[-30,26.6,7],[-24,24,4.4],[-18,21.4,6],[-12,18.4,4],[-6,15,4.6]])fang(cv,...T(J([x,y])),1.25*s,h*s,-1,OLD);
  // 上あご・ひたい
  cv.part({ol:'line',cast:true});cv.poly(smooth(P([[16,-4],[13,-12],[4,-16],[-7,-14],[-17,-9.6],[-29,-8.4],[-38,-5],[-41,1],[-38,5],[-28,4],[-18,2.6],[-6,5],[6,7],[15,5]])),SEA,{n:'sphere',sph:[...T([-6,-8]),28*s,18*s]});const id=cv.cur;scales(cv,id,...T([-14,-12]),...T([16,6]),{gap:4.6,h:3.6,d:.22});
  for(const [x,y,h] of [[-36,3.6,10],[-30,4,5.6],[-24.6,3.4,8],[-19,2.8,5],[-13.6,3.6,6.4],[-8,4.8,4.4],[-3,5.6,4.6]])fang(cv,...T([x,y]),1.4*s,h*s,1,OLD);
  // 骨の めん
  cv.part({ol:'line',cast:true});cv.poly(smooth(P([[8,-15],[-4,-16.6],[-16,-12],[-28,-11],[-38,-7.6],[-42,-1.6],[-38,-1],[-30,-3.6],[-21,-4],[-15,-6.6],[-6,-10.4],[3,-10.4]]),3),OLD,{n:'sphere'});const mk=cv.cur;
  for(const l of [[[-10,-15],[-12,-11],[-10,-9]],[[-24,-11],[-22,-8],[-25,-5]],[[-1,-16],[0,-13],[-2,-11]]])cv.crease(P(l),.7,-.55,{parts:[mk]});cv.part({ol:'none',cast:false});cv.ell(...T([-36,-4.4]),1.7*s,1*s,NIGHT,{rot:-.5});
  spike(cv,T([-31,-9.6]),-2.0,8*s,2*s,OLD);
  if(shut)cv.crease(P([[-13,-4.6],[-5,-3.6],[3,-6.4]]),1.6,-.6);else{
  // 目: 光る 細い 目（まゆの 骨が かぶさる）
  cv.part({ol:'none',cast:false});cv.poly(smooth(P([[-15,-5.4],[-7,-9],[4,-10],[7,-6.4],[0,-3.2],[-9,-3]]),3),NIGHT,{n:[0,0]});
  cv.part({ol:'none',cast:false});cv.poly(smooth(P([[-12.6,-5],[-6,-7.6],[2.4,-8.2],[4,-6.2],[-1,-4],[-8,-3.8]]),3),HOT,{n:[0,0]});cv.part({ol:'none',cast:false});cv.poly(smooth(P([[-9.6,-5.2],[-5,-6.8],[0.6,-7.2],[1.6,-6.2],[-2,-4.8],[-7,-4.5]]),3),GLOW,{n:[0,0]});
  cv.part({ol:'none',cast:false});cv.poly(P([[-4.4,-7.8],[-3.2,-5.8],[-4.2,-3.8],[-5.4,-5.8]]),NIGHT,{n:[0,0]});
  }
  for(const [a,b,c,r] of [[[-16,-7],[-6,-13],[13,-14],2.6]]){cv.part({ol:'line',cast:true});cv.lock(T(c),T(b),T(a),r*s*1.5,.3,OLD,{seg:8,ease:1});}
}
const kairyuOver=(g,S)=>{if(S.f===2)return;const Z=(l,c,t)=>{g.line(l,c,.5,t+3);g.line(l,'#ffffff',.95,t);};
  g.ell(-46,-112,30,20,'#8fe9ff',.13,true);
  Z([[-10,-160],[-2,-150],[-9,-144],[4,-132]],'#6fdcff',2);Z([[104,-66],[112,-54],[104,-48],[113,-36]],'#6fdcff',2);Z([[20,-126],[30,-138],[27,-146],[40,-158]],'#6fdcff',2);
  Z([[-60,-92],[-66,-84],[-60,-80],[-70,-68],[-66,-64],[-76,-52]],'#ffe98a',2);
  for(const [x,y,r] of [[-88,-150,3],[36,-170,3.4],[-10,-88,2.6],[92,-20,2.6]])g.star(x,y,r,'#bff4ff');};

// ───── ★5 黒翼の将 ─────
const IRON=M6(['#0c0a16','#1b1828','#2f2b3e','#4b465c','#7d778e','#d6d2e0'],'#05040c',[-0.42,-0.08,0.26,0.62,0.9]),IRON2=M6(['#08070f','#13111d','#221f2e','#363244','#565067','#8e889c'],'#04030a');
const RUST=M6(['#4a2414','#7a3f1c','#ac6a2c','#d69a48','#f4cd80','#fff4cc'],'#26100c'),CAPE=M6(['#2a0412','#4e0a1c','#7c1426','#a82632','#d44c48','#ff9a80'],'#160208'),WEB5=M6(['#120816','#22102a','#381a40','#542a58','#7c4676','#b884a2'],'#08040c');
const BLOOD=flat('#ff3a26'),EMB=flat('#ffd06a'),STEEL=M6(['#2c3244','#525c74','#8892a8','#bcc6d4','#e8eef4','#ffffff'],'#12141f');
// f … 0 かまえ・1 武器を ふり上げる・2 ふり下ろした・3 目を 回す（武器を つく・頭を たれる）・4 つばさを 下げる（はばたき）
const WEAPON=[[[-86,-8],[-42,-176]],[[-80,-138],[52,-190]],[[30,-108],[-88,-24]],[[-74,-6],[-60,-150]],[[-86,-8],[-42,-176]]];
const ARMS=[[[-50,-88],[-68,-78]],[[-56,-124],[-50,-150]],[[-54,-90],[-52,-50]],[[-48,-86],[-68,-68]],[[-50,-88],[-68,-78]]];
const HAND=[[[46,-86],[52,-60]],[[54,-122],[26,-180]],[[44,-84],[8,-92]],[[42,-82],[40,-50]],[[46,-86],[52,-60]]]; // もう かたほうの 手
function shou(cv,S){const f=S.f>4?0:S.f,low=f===2||f===3||f===4,both=f===1||f===2;
  // つばさ（やぶれた まく）
  for(const d of [-1,1]){batWing(cv,[d*12,-104],[d*42,low?-128:-148],[d*66,low?-140:-178],low?[[d*114,-104],[d*114,-68],[d*100,-36],[d*78,-18],[d*52,-22]]:[[d*112,-158],[d*116,-122],[d*104,-88],[d*82,-62],[d*54,-46]],{web:WEB5,bone:IRON2,claw:OLD,end:[d*16,-66],cs:d,dip:.24,bias:d>0?-.05:0});
    for(const [x,y,r] of [[84,-128,4],[74,-98,3.2],[96,-112,2.6],[58,-84,2.6]]){cv.part({ol:'line',cast:false});const Y=low?y*.55-18:y;cv.poly(smooth([[d*(x-r),Y],[d*x,Y-r*1.7],[d*(x+r*.8),Y-r*.3],[d*(x+r*.2),Y+r*1.5]],3),flat('#1a1626'),{n:[0,0]});}}
  // うしろの マント
  cv.part({ol:'line'});cv.poly([[-22,-112],[22,-112],[34,-70],[42,-30],[37,-6],[31,-16],[24,0],[16,-14],[7,-1],[-2,-15],[-12,-2],[-20,-16],[-29,-1],[-34,-14],[-41,-6],[-42,-34],[-34,-72]],CAPE,{n:'sphere',cx:.7});for(const x of [-28,-15,0,15,28])cv.crease([[x*.5,-100],[x*.9,-50],[x*1.1,-14]],1,-.34,{parts:[cv.cur]});
  // 足
  for(const d of [-1,1]){const X=d*15;tube(cv,[[d*10,-62],[X+d*4,-40],[X+d*3,-28]],[11.5,10,8.4],IRON2);const g=tube(cv,[[X+d*3,-32],[X+d*5,-16],[X+d*4,-5]],[9.4,8.6,7],IRON);void g;
    cv.part({ol:'line',cast:true});cv.poly([[X-d*7,-3],[X-d*6,-9],[X+d*8,-10],[X+d*16,-4],[X+d*22,0.6],[X-d*8,0.6]],IRON,{n:'sphere'});
    cv.part({ol:'line',cast:true});cv.poly([[X+d*4,-49],[X+d*14,-40],[X+d*11,-27],[X+d*3,-21],[X-d*6,-30],[X-d*6,-40]],IRON,{n:'bevel',bw:2.4});spike(cv,[X+d*6,-42],-Math.PI/2+d*.7,13,3.2,OLD);
    cv.part({ol:'soft',cast:false});cv.stroke(curve([[X-d*4,-13],[X+d*5,-10.5],[X+d*13,-13]],4),Array(9).fill(1.1),RUST);}
  // 腰ぬの・ベルト
  cv.part({ol:'line',cast:true});cv.poly([[-13,-68],[13,-68],[16,-40],[11,-22],[6,-32],[1,-16],[-5,-31],[-11,-20],[-16,-40]],CAPE,{n:'sphere'});for(const x of [-6,4])cv.crease([[x,-64],[x*1.3,-34]],.9,-.34,{parts:[cv.cur]});
  for(const d of [-1,1])for(const [x,y] of [[24,-58],[17,-62]]){cv.part({ol:'line',cast:true});cv.poly([[d*(x-9),y-8],[d*(x+2),y-9],[d*(x+7),y+12],[d*(x-1),y+19],[d*(x-9),y+10]],IRON,{n:'bevel',bw:2});}
  // どう・むねの よろい
  cv.part({ol:'line',cast:true});cv.poly(smooth([[0,-122],[18,-118],[28,-106],[26,-88],[17,-72],[14,-62],[-14,-62],[-17,-72],[-26,-88],[-28,-106],[-18,-118]],4),IRON,{n:'sphere',sph:[-3,-98,34,40]});const ch=cv.cur;
  for(const y of [-78,-71])cv.crease(curve([[-17,y],[0,y+4],[17,y]],4),.9,-.5,{parts:[ch]});cv.crease([[0,-120],[0,-92]],.8,-.4,{parts:[ch]});for(const d of [-1,1]){cv.crease(curve([[d*3,-90],[d*14,-88],[d*24,-96]],4),1,-.5,{parts:[ch]});cv.crease(curve([[d*3,-91.6],[d*14,-89.6],[d*24,-97.6]],4),.5,.34,{parts:[ch]});}
  cv.part({ol:'line',cast:true});cv.poly([[0,-116],[9,-106],[5,-94],[0,-88],[-5,-94],[-9,-106]],RUST,{n:'bevel',bw:2});cv.part({ol:'line',cast:false});cv.poly([[0,-111],[5,-105],[0,-94],[-5,-105]],gem6('#ff3420'),{n:'bevel',bw:1.6});
  cv.part({ol:'none',clip:ch,cast:false});for(const l of [[[8,-102],[15,-98],[13,-92],[21,-86]],[[-8,-100],[-14,-104],[-19,-100],[-25,-104]],[[-4,-90],[-9,-84],[-6,-79],[-11,-72]]])cv.stroke(l,l.map((_,i)=>1.3-i*.3),BLOOD);
  cv.part({ol:'line',cast:true});cv.poly([[-15,-68],[15,-68],[15,-61],[-15,-61]],RUST,{n:'bevel',bw:1.4});cv.part({ol:'line',cast:false});cv.ell(0,-64.6,5.4,5.4,OLD);
  // 戦斧つきの 槍（左の 手）
  const [A,B]=WEAPON[f];const pole=()=>{const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L],v=[-u[1],u[0]],Q=(l,s)=>[A[0]+u[0]*l+v[0]*s,A[1]+u[1]*l+v[1]*s];
    cv.part({ol:'line',cast:true});cv.stroke([Q(0,0),Q(L-20,0)],[2.6,2.6],IRON2);for(const l of [44,52,60,104,112,120]){cv.part({ol:'soft',cast:false});cv.stroke([Q(l,-3),Q(l,3)],[1.3,1.3],RUST);}
    spike(cv,Q(2,0),Math.atan2(-u[1],-u[0]),14,3.4,STEEL);
    for(const d of [-1,1]){cv.part({ol:'line',cast:true});cv.poly(smooth([Q(L-30,d*2),Q(L-34,d*13),Q(L-20,d*25),Q(L+2,d*27),Q(L-9,d*17),Q(L-10,d*9),Q(L-16,d*3)],3),STEEL,{n:'bevel',bw:2.6});}
    cv.part({ol:'line',cast:true});cv.poly([Q(L-24,-5),Q(L-12,-9),Q(L+34,0),Q(L-12,9),Q(L-24,5)],STEEL,{n:'bevel',bw:4});cv.part({ol:'none',cast:false});cv.stroke([Q(L-12,0),Q(L+20,0)],[1.5,.5],BLOOD);cv.part({ol:'line',cast:false});cv.ell(...Q(L-22,0),5,5,gem6('#ff3420'));};if(f!==2)pole();
  // うで
  const arm=(sh,el,ha,d)=>{tube(cv,[sh,[mix(sh[0],el[0],.5)+d*1.5,mix(sh[1],el[1],.5)],el],[9.4,8.6,7.4],IRON2);tube(cv,[el,[mix(el[0],ha[0],.5),mix(el[1],ha[1],.5)],ha],[9,8.6,6.4],IRON);spike(cv,el,Math.atan2(el[1]-ha[1],el[0]-ha[0])+d*-.3,12,3.2,OLD);cv.part({ol:'line',cast:true});cv.ell(ha[0],ha[1],7,6.4,IRON);};
  const H=ARMS[f],G=HAND[f],grip=(h)=>{for(const k of [-4,0,4]){cv.part({ol:'line',cast:false});cv.lock([h[0]-5,h[1]-2+k],[h[0]+2,h[1]-4+k],[h[0]+7,h[1]+1+k],2.3,.4,IRON,{seg:5,ease:1});}};
  if(both){arm([28,-108],G[0],G[1],1);if(f===2){pole();grip(G[1]);}}arm([-28,-108],H[0],H[1],-1);grip(H[1]);if(both&&f===1)grip(G[1]);
  if(!both)arm([28,-108],G[0],G[1],1);if(!both)for(const [a,l] of [[1.0,13],[1.4,15],[1.8,14],[2.3,11]]){const p=[G[1][0]+Math.cos(a)*5,G[1][1]+Math.sin(a)*5];cv.part({ol:'line',cast:true});cv.lock(p,[p[0]+Math.cos(a)*l*.5+2,p[1]+Math.sin(a)*l*.5],[p[0]+Math.cos(a+.24)*l,p[1]+Math.sin(a+.24)*l],2.4,.12,STEEL,{seg:7,ease:1.1});}
  // かたよろい
  for(const d of [-1,1]){for(const [x,y,w,h] of [[34,-103,15,11],[32,-111,17,12]]){cv.part({ol:'line',cast:true});cv.poly(smooth([[d*(x-w),y+h*.5],[d*(x-w*.7),y-h*.8],[d*(x+w*.2),y-h],[d*(x+w),y],[d*(x+w*.8),y+h*.8],[d*x,y+h*.6]],4),IRON,{n:'sphere'});cv.crease(curve([[d*(x-w*.8),y+h*.2],[d*x,y+h*.24],[d*(x+w*.8),y+h*.5]],4),.8,.4,{parts:[cv.cur]});}
    for(const [x,y,a,l] of [[26,-121,-1.25,19],[37,-119,-.85,24],[47,-110,-.35,18]])spike(cv,[d*x,y],d>0?a:Math.PI-a,l,3.8,OLD,{bend:-3*d});}
  // 毛の えりまき
  for(let i=0;i<13;i++){const u=i/12,x=mix(-25,25,u),y=-116+Math.sin(u*Math.PI)*8;cv.part({ol:'line',cast:true});cv.lock([x,y-5],[x*1.05,y+2],[x*1.16,y+11+Math.sin(u*Math.PI)*3],3.6,.16,i%2?IRON2:WEB5,{seg:6,ease:1.1});}
  // かぶと
  const T=f===3?at(-7,-122,-.3,1.18):f===2?at(-9,-128,-.14,1.18):at(-2,-132,-.03,1.18);for(const d of [-1,1]){cv.part({ol:'line',cast:true});const h=curve([[11,-6],[25,-9],[33,-22],[27,-41],[15,-52]].map(([x,y])=>T([d*x,y])),7);cv.stroke(h,h.map((_,i)=>7*(1-i/(h.length-1))**.75+.4),OLD);const id=cv.cur;for(let i=3;i<h.length-6;i+=3){const a=h[i],b=h[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/L*7,(b[0]-a[0])/L*7];cv.crease([[a[0]+n[0],a[1]+n[1]],[a[0]-n[0],a[1]-n[1]]],.8,-.42,{parts:[id]});}}
  cv.part({ol:'line',cast:true});cv.poly(smooth(T.all(mirror([[0,-20],[9,-18],[15,-9],[15,3],[11,13],[5,19],[0,21]])),4),IRON,{n:'sphere',sph:[...T([-3,-6]),19,22]});
  cv.part({ol:'none',cast:false});cv.poly(T.all([[-12.6,-3],[-4,1],[0,4],[4,1],[12.6,-3],[11,6],[6.4,12],[4,17],[0,18.6],[-4,17],[-6.4,12],[-11,6]]),NIGHT,{n:[0,0]});
  for(const d of [-1,1]){cv.part({ol:'none',cast:false});cv.poly(T.all([[d*11.4,-0.8],[d*3.2,3.6],[d*5,6.6],[d*10,4.4]]),f===3?RUST:BLOOD,{n:[0,0]});if(f===3)continue;cv.part({ol:'none',cast:false});cv.poly(T.all([[d*9.6,1.2],[d*4.8,4],[d*6,5.2],[d*9,3.6]]),EMB,{n:[0,0]});}
  // ほおあて: 下へ とじる くろがね。歯は 上から 下へ・きばは 外へ
  for(const x of [-6.2,-3.1,0,3.1,6.2])fang(cv,...T([x,8.6+Math.abs(x)*.5]),1.4,x?7:9,1,OLD);
  for(const d of [-1,1]){cv.part({ol:'line',cast:true});cv.poly(T.all([[d*15.4,0],[d*12.4,6.6],[d*8.4,11.6],[d*5.4,18],[d*2.6,20.4],[d*3.4,28],[d*9.4,23],[d*15,12]]),IRON,{n:'bevel',bw:2});cv.part({ol:'line',cast:true});cv.lock(T([d*8.6,20]),T([d*17,20]),T([d*21,9]),3,.12,OLD,{seg:8,ease:1.1});}
  cv.part({ol:'line',cast:true});cv.poly(T.all([[0,6],[3,-2],[13.6,-6.6],[14,-11],[5,-9],[2.4,-22],[0,-31],[-2.4,-22],[-5,-9],[-14,-11],[-13.6,-6.6],[-3,-2]]),RUST,{n:'bevel',bw:2});
}
const shouOver=(g,S)=>{const f=S.f;for(const [x,y,r] of [[2,-102,15]])g.ell(x,y,r,r,'#ff4a2a',.2,true);
  if(!f||f===1||f===4)for(const d of [-1,1]){const l=[[d*11-2,-131],[d*22,-136],[d*34,-134]];g.line(l,'#ff5a3a',.5,4);g.line(l,'#ffd08a',.7,1);}
  for(let i=0;i<26;i++){const a=(i*137.5)%360,x=-104+((i*61)%208),y=-10-((i*47)%168);g.ell(x,y,1+(i%3)*.5,1+(i%3)*.5,i%3?'#ff6a3a':'#ffd890',.8,true);void a;}
  if(!f||f===4)g.star(-32,-214,6,'#ffb890');else if(f===1)g.star(80,-201,7,'#fff0d0');else if(f===2)g.star(-112,-8,7,'#ffb890');};

// ───── ★2・★3 の ガオドン（形は 森の竜と 同じ 組み。黒い よろい・古い きず・細く 光る 目）─────
const DK=M6(['#0a1a1c','#12292a','#1c3e3a','#2c5a4e','#4f8472','#a4cdb8'],'#050d10'),DK2=M6(['#07100f','#0d1f1e','#152f2c','#20443d','#3a6457','#7fa694'],'#040a0c'),DBEL=M6(['#2e2a30','#4a434a','#6b6166','#8e8482','#b7ada4','#e6ded0'],'#17141a'),DWEB=M6(['#260a18','#431024','#661a30','#8f2a3c','#bf4c50','#f0998a'],'#14060e'),DHORN=M6(['#2c2620','#4c4234','#776850','#a4946f','#d0c39a','#f6eed0'],'#15110e');
const PLT=M6(['#07080e','#0e1019','#181b27','#262b3b','#444c61','#98a4ba'],'#04050a',[-.4,-.1,.2,.5,.74]),RIM=M6(['#4a2c16','#754a20','#a5702e','#cf9a48','#f0c978','#fff0c0'],'#241408');
const gaodon=front({
  m:DK,m2:DK2,belly:DBEL,web:DWEB,horn:DHORN,iris:['#e02a10','#ff8a1c','#fff2a0'],white:'#3a0c10',dark:'#050d10',lid:.5,hs:1.06,browM:PLT,wing:[[30,-86],[47,-110],[69,-88],[66,-62],[52,-44]],
  tailTip(cv,p,S){const r=S.sway*.12;for(const a of [-1.25,.45,-.4]){const T=at(p[0],p[1]+2,a*.8+r);cv.part({ol:'line'});cv.poly(T.all([[-3.4,1],[-4.6,-7],[0,-21],[4.6,-7],[3.4,1]]),PLT,{n:'bevel',bw:2});}},
  horns(cv,T,S,near){const s=T.s;
    if(near){ // ひたいの よろい・片方の つのは おれて いる
      cv.part({ol:'line',cast:true});cv.poly(T.all([[0,1],[-3.6,-5],[-10.6,-9.6],[-10,-15],[-4.6,-17],[0,-25],[4.6,-17],[10,-15],[10.6,-9.6],[3.6,-5]]),PLT,{n:'bevel',bw:2.2});cv.part({ol:'line',cast:false});cv.poly(T.all([[0,-17],[2.6,-12.6],[0,-8],[-2.6,-12.6]]),gem6('#ff3420'),{n:'bevel',bw:1.2});return;}
    for(const [x,a,L] of [[7,.5,17],[-7,-.5,17],[13,1,14],[-13,-1,14]])spike(cv,T([x,-10]),-Math.PI/2+a,L*s,3.4*s,DHORN);
    for(const d of [-1,1]){const P=curve([[8,-11],[20,-18],[33,-14],[35,-29],[26,-40]].map(([x,y])=>T([d*x,y])),7),n=d>0?P.length-11:P.length-1;cv.part({ol:'line'});const Q=P.slice(0,n+1);cv.stroke(Q,Q.map((_,i)=>(5.2*(1-i/(P.length-1))**.8+.3)*s),DHORN);const id=cv.cur;for(let i=2;i<n-2;i+=3){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*5,ny=(b[0]-a[0])/l*5;cv.crease([[a[0]+nx,a[1]+ny],[a[0]-nx,a[1]-ny]],.6,-.4,{parts:[id]});}}},
  chest(cv,U,S,id){ // むねあて（肩から みぞおち）・わき腹の ふかい きず
    cv.part({ol:'line',cast:true});cv.poly(shape([[0,-66],[11,-66],[20,-58],[21.4,-46],[14,-36],[6,-32],[0,-28],[-6,-32],[-14,-36],[-21.4,-46],[-20,-58],[-11,-66]].map(p=>U(...p)),3),PLT,{n:'sphere',sph:[...U(-2,-50),24,26]});const c=cv.cur;
    for(const d of [-1,1]){cv.crease([U(d*2,-37),U(d*11,-42),U(d*20,-50)],.8,-.5,{parts:[c]});cv.crease([U(d*2,-38.4),U(d*11,-43.4),U(d*20,-51.4)],.5,.36,{parts:[c]});}
    cv.crease([U(0,-64),U(0,-30)],.6,-.4,{parts:[c]});cv.part({ol:'soft',cast:false});const R=[[-20,-58],[-11,-65],[0,-62],[11,-65],[20,-58]].map(p=>U(...p));cv.stroke(curve(R,5),curve(R,5).map(()=>1.3),RIM);
    {const p=U(0,-50);cv.part({ol:'line',cast:true});cv.poly([[0,-8],[6.4,0],[0,9],[-6.4,0]].map(([x,y])=>[p[0]+x,p[1]+y]),RIM,{n:'bevel',bw:1.8});cv.part({ol:'line',cast:false});cv.poly([[0,-4.6],[3.6,0],[0,5.4],[-3.6,0]].map(([x,y])=>[p[0]+x,p[1]+y]),gem6('#ff3420'),{n:'bevel',bw:1.2});}
    for(const [a,b] of [[[-18,-30],[-7,-20]],[[-19,-25],[-9,-15]],[[-18,-20],[-11,-12]]]){cv.part({ol:'none',clip:id,cast:false});cv.stroke([U(...a),U((a[0]+b[0])/2+.8,(a[1]+b[1])/2-.6),U(...b)],[.5,1.3,.3],flat('#e8a294'));}
    cv.crease([U(6,-58),U(12,-52),U(10,-47),U(16,-41)],.8,-.6,{parts:[c]});},
  collar(cv,U,S){ // 肩よろい（うでの 上）・とげ
    for(const d of [-1,1]){for(const [x,y,w,h] of [[23,-50,10.5,7],[22,-55.6,11.6,8]]){const p=U(d*x,y);cv.part({ol:'line',cast:true});cv.poly(shape([[-w,h*.6],[-w*.76,-h*.7],[0,-h],[w*.86,-h*.4],[w,h*.7],[0,h*.5]].map(([a,b])=>[p[0]+d*a,p[1]+b]),4),PLT,{n:'sphere'});cv.crease(curve([[-w*.8,h*.2],[0,h*.1],[w*.86,h*.34]].map(([a,b])=>[p[0]+d*a,p[1]+b]),4),.7,.4,{parts:[cv.cur]});}
      for(const [x,y,a,l] of [[17,-62,-1.25,10],[25,-62,-.85,13],[32,-57,-.35,10]])spike(cv,U(d*x,y),d>0?a:Math.PI-a,l,2.8,DHORN);}},
  face(cv,T,S,id){for(const d of [-1,1])for(const [y,L] of [[10,9],[14,7]])spike(cv,T([d*(12.4-(y-10)*.8),y-1]),Math.PI/2-d*.8,L*T.s,2.2*T.s,DHORN);
    // 目から ほおへの 古い きず
    for(const [a,b,w] of [[[5.4,-11],[14.4,9.4],1],[[-6,6],[-13,9.6],.9]]){cv.part({ol:'none',cast:false});const A=T(a),B=T(b);cv.stroke([A,[mix(A[0],B[0],.5)+.8,mix(A[1],B[1],.5)],B],[.4*w,w,.3*w],flat('#d08a80'));}},
});
const gaodonOver=(g,S)=>{const k=.5+Math.sin((S.t||0)*6.28)*.2;if(!S.shut&&!S.hurt)for(const d of [-1,1]){const y=-89+S.wind*3+S.hit*4+S.down*14;g.line([[d*6,y+1.4],[d*16,y-2.6],[d*25,y-5.4]],'#ff4a20',k*.8,3);g.line([[d*6,y+1.4],[d*16,y-2.6],[d*22,y-4.4]],'#ffd890',k,1);}
  if(S.hit)for(let i=0;i<8;i++)g.ell(0,-62+i*3.6,5+i*1.6,4+i,i%2?'#ff9a4a':'#fff0c0',.4,true);
  for(let i=0;i<9;i++){const u=((S.t||0)+i*.37)%1,x=-52+((i*47)%104);g.ell(x,-14-u*70-((i*23)%30),.9,.9,i%2?'#ff7a3a':'#ffc870',(1-u)*.8,true);}};

export const SIDE_FINE = {
  side_gaodon: { size: [92, 86], u: 1.5, pad: [2, 2], kind: 'swing', paint: gaodon, over: gaodonOver },
  side_kairyu: { size: [166, 93], u: 2, kind: 'bite', paint: kairyu, over: kairyuOver },
  side_shou: { size: [123, 109], u: 2, kind: 'swing', paint: shou, over: shouOver },
};
