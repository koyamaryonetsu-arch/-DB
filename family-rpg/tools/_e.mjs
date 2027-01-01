import { catchUpMult, storyTopLv } from '../public/js/shared/data/exp-slow.js';
import { STORY_ACTS, actFights } from './exp-catchup.mjs';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
let m=[0];for(let lv=100;lv<=storyTopLv()+3;lv++)for(let g=1;g<=5;g++){const r=catchUpMult(lv,lv+g)/catchUpMult(lv,lv+g-1);if(r>m[0])m=[r,lv,g]}
console.log(storyTopLv(),m);let p=0;for(const [n,pre,b] of STORY_ACTS){if(n.startsWith('第5部'))console.log(n,b-p,((actFights(pre,p,b)-actFights(pre,p,b,0))/(b-p||1)).toFixed(2));p=b}
for(const [k,v] of Object.entries(MONSTERS))if(/^c1[67]/.test(k)&&!v.boss)console.log(k,v.lv,v.hp,v.exp);process.exit()
