// 仮の 絵（第144回。絵の 係の gear-icon.js が できたら さしかえる）: gearIcon(id, size) → 装備の 絵の canvas
import { ITEMS, baseItemId } from '../../shared/data/items.js';

const hue = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
export function gearIcon(id, size = 72) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  c.className = 'gear-icon';
  c.style.width = c.style.height = `${size}px`;
  const it = ITEMS[id];
  if (!it) return c;
  const x = c.getContext('2d');
  const h = hue(baseItemId(id));
  const A = `hsl(${h} 60% 62%)`, B = `hsl(${h} 45% 36%)`;
  x.lineWidth = 5; x.strokeStyle = '#120c24'; x.lineJoin = 'round'; x.lineCap = 'round';
  const poly = (pts, f) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.stroke(); x.fillStyle = f; x.fill(); };
  if (it.type === 'weapon') {
    x.translate(48, 48); x.rotate(Math.PI / 4); x.translate(-48, -48);
    if (['staff', 'spear', 'bat'].includes(it.cat)) { poly([[45, 26], [51, 26], [51, 92], [45, 92]], B); poly([[48, 2], [58, 18], [48, 32], [38, 18]], A); } else if (it.cat === 'axe') { poly([[45, 10], [51, 10], [51, 92], [45, 92]], B); poly([[50, 12], [76, 6], [80, 40], [50, 36]], A); } else { poly([[48, 2], [56, 14], [55, 64], [41, 64], [40, 14]], A); poly([[30, 62], [66, 62], [66, 70], [30, 70]], B); poly([[44, 70], [52, 70], [52, 92], [44, 92]], B); }
  } else if (it.type === 'armor') poly([[30, 14], [66, 14], [88, 30], [78, 46], [70, 40], [72, 86], [24, 86], [26, 40], [18, 46], [8, 30]], A);
  else if (it.type === 'shield') { poly([[48, 8], [82, 18], [78, 58], [48, 90], [18, 58], [14, 18]], A); poly([[48, 26], [62, 32], [60, 54], [48, 68], [36, 54], [34, 32]], B); } else if (it.type === 'head') { poly([[14, 66], [20, 34], [48, 14], [76, 34], [82, 66]], A); poly([[8, 64], [88, 64], [84, 76], [12, 76]], B); } else { x.beginPath(); x.arc(48, 56, 24, 0, 7); x.stroke(); x.strokeStyle = A; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#120c24'; x.lineWidth = 5; poly([[48, 10], [62, 24], [48, 40], [34, 24]], B); }
  return c;
}
