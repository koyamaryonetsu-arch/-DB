



import { KUMOI_NPC_LOOKS } from './ch5-kumoi-art.js?v=9cac4326539a';

const { wingSize: _small, ...PIPI } = KUMOI_NPC_LOOKS.pipi;
export const TOP_NPC_LOOKS = {
nocto_star: { hair: '#24223a', hairStyle: 'short', skin: 1, outfit: 'robe', robeMain: '#2e3c78', robeTrim: '#f2d870', small: true, cape: '#3c4c94' },
pipi_fly: { ...PIPI, wings: '#ffffff' },
};
