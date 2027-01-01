import { MAPS, condOk, canStand } from '../public/js/shared/maps/index.js'; import { SCRIPTS } from '../public/js/shared/data/story.js'; const { Field } = await import('../public/js/client/field.js');
const L=[];for(const k of ['c15a','c15b','c15c','c15d','c16a','c16b','c16c','c16d','c17a','c17b','c17c']){const m=await import(`../public/js/shared/maps/${k}-flags.js`);L.push(...m[`${k.toUpperCase()}_LINE`])}
for(const upto of ['c17_act2','c17c_start','c17c_rest']){const i=L.indexOf(upto);if(i<0){console.log('no',upto);continue}const F=new Set(L.slice(0,i+1)),has=f=>F.has(f);
for(const m of Object.values(MAPS))for(const n of m.npcs)if(/^c17c_(f_|ship)/.test(n.id)&&condOk(n.show,has)){const near=[...m.npcs.filter(o=>o!==n&&condOk(o.show,has)),...m.actions.filter(o=>condOk(o.show,has))].filter(o=>Math.hypot(o.x-n.x,o.y-n.y)<3).map(o=>`${o.id||o.script}@${o.x},${o.y}`);
 const f=Object.assign(Object.create(Field.prototype),{map:m,npcState:new Map(m.npcs.map(k=>[k.id,{x:k.x,y:k.y}]))});f.npcVisible=k=>condOk(k.show,has);let reach=0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(canStand(m,n.x+x,n.y+y,has))for(const [a,b] of [[0,-1],[0,1],[1,0],[-1,0]])if(f.npcNear(n.x+x+a*0.9,n.y+y+b*0.9)?.id===n.id)reach++;
 console.log(upto,m.id,n.id,n.x,n.y,'script',!!SCRIPTS[n.script],'向いて 選べる 数',reach,'そば',near.join(' '))}}
process.exit()
