// 第3章の 品・魔物・地図の id が 入って いる 一覧（shared の 全部の export）
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root=new URL('../public/js/shared/',import.meta.url).pathname, files=[];const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?walk(p):e.name.endsWith('.js')&&files.push(p)}};walk(root);
const { MONSTERS }=await import(pathToFileURL(root+'data/monsters.js')), { ITEMS }=await import(pathToFileURL(root+'data/items.js'));
const { ITEMS: OI }=await import('/tmp/claude-0/s/328469679447/scratchpad/open17/old/family-rpg/public/js/shared/data/items.js'), { MONSTERS: OM }=await import('/tmp/claude-0/s/328469679447/scratchpad/open17/old/family-rpg/public/js/shared/data/monsters.js');
const newI=(o=>Object.keys(ITEMS).filter(k=>!o.has(k)))(new Set(Object.keys(OI))), newM=(o=>Object.keys(MONSTERS).filter(k=>!o.has(k)))(new Set(Object.keys(OM))); console.log('新しい品',newI.length,newI.map(k=>`${k}:${ITEMS[k].name}`).join(' ')); console.log('新しい魔物',newM.map(k=>`${k}:${MONSTERS[k].name}`).join(' '));
const oi=1;const set=new Set([...newI,...newM]);
for(const f of files){const rel=f.slice(root.length);if(/c17/.test(rel)&&!/world/.test(rel))continue;let m;try{m=await import(pathToFileURL(f))}catch(e){continue}
 for(const [k,v] of Object.entries(m)){if(!v||typeof v!=='object')continue;const hit=new Set(),seen=new Set();let n=0;const go=(x,d)=>{if(d>6||++n>400000)return;if(typeof x==='string'){if(set.has(x))hit.add(x);return}if(!x||typeof x!=='object'||seen.has(x))return;seen.add(x);const it=x instanceof Set||(x instanceof Map)?[...x]:null;if(it){it.forEach(y=>go(y,d+1));return}for(const q of Object.keys(x)){if(set.has(q))hit.add(q);let y;try{y=x[q]}catch{continue}go(y,d+1)}};if(k==='MAPS'||v instanceof Uint8Array)continue;go(v,0);if(hit.size)console.log(rel,k,hit.size,[...hit].slice(0,8).join())}}
process.exit()
