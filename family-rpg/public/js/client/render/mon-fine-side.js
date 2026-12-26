// 横から見る 冒険（client/famact.js）の ★4・★5 の ボスの こまかい 絵。mon-fine.js の paintMon・monBox から 読む（図鑑・戦いには 出ない）
//   kairyu … 嵐の海竜 ネブラス。コマ 0 口を ひらく（ほえる・かみつく・なぎはらう）・1 口を とじる（頭が 橋に 乗って いる）・2 目を とじる（たおれた）
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）。左を 向く
import { M6, shape, at, scales, spike, fang, mix, mouthIn, tongue } from './mon-fine-kit.js';
import { tube } from './mon-fine-rig.js';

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


export const SIDE_FINE = {
  side_kairyu: { size: [166, 93], u: 2, kind: 'bite', paint: kairyu, over: kairyuOver },
};
