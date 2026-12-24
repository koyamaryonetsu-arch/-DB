// 第4部 第3章 第4幕 B班: 乗り物「大皿のふね」（第4部 クリアの ごほうび。id は maps/c14d-flags.js の C14D_VEHICLE。vehicles.js で まぜる）
// ・乗り物屋では 売らない（jobs: []・gift: true）。台本が 家族 みんなに わたす（data/story-c14d.js の prizeSteps）
// ・絵: こまかい 絵 … client/render/vehicle-fine-float.js の c14d_plate_ship ／ これまでの 絵 … client/render/qv-art.js
export const VEHICLES_C14D = {
  c14d_plate_ship: { name: '大皿のふね', price: 9000, jobs: [], gift: true, desc: 'わけあう日の大皿で作った、白と青のふね。陸の上を、すべるように進む。大きなフォークの帆柱で、赤いナプキンの旗がゆれる。' },
};
