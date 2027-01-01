const r='../public/js/shared/';const FG=await import(r+'data/forge.js'),IS=await import(r+'item-sources.js'),S=await import(r+'data/story.js');await import(r+'maps/index.js');const C=await import(r+'data/companions.js'),{MONSTERS}=await import(r+'data/monsters.js');
const L=[...S.STORY_STEPS];const F={};for(const k of ['c15a','c15b','c15c','c15d','c16a','c16b','c16c','c16d','c17a','c17b','c17c','c17d']){const m=await import(r+`maps/${k}-flags.js`);for(const f of m[`${k.toUpperCase()}_LINE`])if(!L.includes(f))L.push(f)}
const at=(f)=>({flags:Object.fromEntries(L.slice(0,L.indexOf(f)+1).map(x=>[x,true])),quests:{},items:[],keyItems:[],equip:{},level:180,companions:[]});
const {newCharacter}=await import(r+'stats.js');
for(const f of ['c16_act4','c17a_start','c17_act2','c17_clear']){if(!L.includes(f)){console.log('no',f);continue}const c={...newCharacter({id:'a',name:'a',look:{},job:'warrior'}),...at(f)};
 const hit=x=>[...new Set(JSON.stringify(x)?.match(/c17[a-d]\w*/g)||[])].length;
 console.log(f,'forge',hit(FG.openRecipes((x)=>!!c.flags[x])),'quests',await (async()=>{const Q=await import(r+'data/subquest-hints.js');return hit(Q.subQuestHints().filter(q=>q.open.every(x=>c.flags[x])))})());
 const sp=Object.keys(C.MONSTER_FRIENDS).filter(s=>MONSTERS[s]);let kids=new Set();for(let i=0;i<sp.length;i++)for(const j of [7,31,101]){const l=C.breedCandidates({species:sp[i],level:60,plus:9},{species:sp[(i+j)%sp.length],level:60,plus:9},MONSTERS,c)?.list||[];if(/^c17/.test(sp[i])||/^c17/.test(sp[(i+j)%sp.length]))continue;for(const k of l)if(/^c17/.test(k.species||k))kids.add(k.species||k)}
 console.log('  配合',[...kids].join(),'うわさ',hit(C.breedRumors(c,MONSTERS,300)));}
console.log(Object.keys(IS).join());console.log(FG.openRecipes.toString().slice(0,300));process.exit()
