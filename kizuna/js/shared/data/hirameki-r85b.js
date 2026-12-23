





import { R85B_FIRE } from './abilities-r85b.js?v=9cac4326539a';

const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R85B_ABILITIES = {

hi_hikunai: sk('enjutsushi', {
name: '火のクナイ', kana: 'ひのくない', mp: 7, target: 'enemy',
effect: { type: 'phys', mult: 2.3, element: 'fire' },
desc: '炎をまとったクナイを、敵1体に投げつける。炎のダメージ。', cast: '{a}は、火のクナイを投げた！', anim: 'r85b_kiba',
}),

hi_ryuken: sk('rekka', {
name: '火竜のこぶし', kana: 'かりゅうのこぶし', mp: 20, target: 'enemy',
effect: { type: 'phys', mult: 3.7, element: 'fire' },
desc: '火竜の炎を右腕に集めて、敵1体を思い切りなぐる。炎のとても大きなダメージ。', cast: '{a}「くらえ、火竜のこぶし！」', anim: 'r85b_kiba',
}),
};
for (const id of Object.keys(HIRA_R85B_ABILITIES)) R85B_FIRE.add(id);


export const HIRAMEKI_R85B = {
hi_hikunai: { from: { ej_hanabi: 15, ej_shuriken: 10 } },
hi_ryuken: { from: { rk_kiba: 12, rk_ryu: 15 } },
};
