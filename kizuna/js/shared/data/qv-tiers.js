











export const QV_TIERS = ['基本', '上級', '超級', '伝説', '幻'];
export const QV_TIER_TOP = QV_TIERS.length - 1;

export const TIER_SKIP_LV = 20;
export const tierName = (t) => QV_TIERS[t] || QV_TIERS[0];

export const tierMon = (mon, t) => (t > 0 ? `${mon}_${t}` : mon);
export const tierEnc = (enc, t) => (t > 0 ? `${enc}_${t}` : enc);

export const clampTier = (t) => Math.max(0, Math.min(QV_TIER_TOP, Math.floor(Number(t) || 0)));
