// 第143回: 天気の 小さい しるし（時計の 横・戦い）。18×18 の 丸い ふだ
export const WXI = 18;
const BG = { clear: '#4aa4f0', star: '#1c2450', cloud: '#7f93ad', rain: '#4a6690', thunder: '#3c3f6a', fog: '#8fa0b0', wind: '#5fb0a8', snow: '#6f9fd8', sand: '#c89a58', bow: '#6ab8f4' };
const cloud = (x, y, c, d) => {
  x.fillStyle = d; x.fillRect(4, y + 3, 10, 3); x.fillRect(6, y + 1, 6, 3);
  x.fillStyle = c; x.fillRect(4, y + 2, 10, 3); x.fillRect(5, y + 1, 8, 1); x.fillRect(6, y, 4, 1); x.fillRect(10, y + 1, 2, 1);
};
export function drawWxIcon(x, kind) {
  x.clearRect(0, 0, WXI, WXI);
  for (let py = 0; py < WXI; py++) for (let px = 0; px < WXI; px++) {
    const d = Math.hypot(px + 0.5 - 9, py + 0.5 - 9);
    if (d > 9) continue;
    x.fillStyle = d > 8 ? '#1b1330' : d > 7.1 ? '#fff6d8' : BG[kind] || BG.clear;
    x.fillRect(px, py, 1, 1);
  }
  const dot = (c, list, w = 1, h = 1) => { x.fillStyle = c; for (const [a, b] of list) x.fillRect(a, b, w, h); };
  switch (kind) {
    case 'clear':
      x.fillStyle = '#ffd84a'; x.fillRect(7, 6, 4, 6); x.fillRect(6, 7, 6, 4);
      x.fillStyle = '#fff8c0'; x.fillRect(7, 7, 2, 2);
      dot('#fff0a0', [[8, 3], [9, 3], [8, 14], [9, 14], [3, 8], [3, 9], [14, 8], [14, 9], [5, 5], [12, 5], [5, 12], [12, 12]]);
      break;
    case 'star':
      x.fillStyle = '#fff2b0'; x.fillRect(7, 5, 4, 8); x.fillRect(6, 6, 2, 6);
      x.fillStyle = BG.star; x.fillRect(9, 4, 4, 6);
      dot('#ffffff', [[12, 11], [4, 6], [12, 5]]);
      break;
    case 'cloud': cloud(x, 6, '#ffffff', '#c4d0de'); break;
    case 'rain': cloud(x, 4, '#f2f6fb', '#b4c2d4'); dot('#9fdcff', [[5, 11], [8, 12], [11, 11]], 1, 3); break;
    case 'thunder': cloud(x, 4, '#d6dbe8', '#9aa2ba'); dot('#ffe45a', [[9, 10], [8, 11], [9, 12], [8, 13]], 2, 1); dot('#9fdcff', [[5, 11], [12, 11]], 1, 2); break;
    case 'fog': dot('#ffffff', [[4, 6], [6, 9], [4, 12]], 8, 1); dot('#dfe8ee', [[7, 7], [4, 10], [7, 13]], 6, 1); break;
    case 'wind': dot('#ffffff', [[4, 6], [4, 9], [5, 12]], 7, 1); dot('#ffffff', [[11, 5], [11, 8], [12, 11]]); dot('#a8e06a', [[12, 9], [6, 4], [13, 13]], 2, 1); break;
    case 'snow': dot('#ffffff', [[8, 4], [8, 6], [8, 10], [8, 12], [4, 8], [6, 8], [10, 8], [12, 8]], 2, 2); dot('#e6f2ff', [[5, 5], [12, 5], [5, 12], [12, 12]]); dot('#ffffff', [[8, 8]], 2, 2); break;
    case 'sand': dot('#fff0c8', [[4, 6], [7, 9], [4, 12]], 7, 1); dot('#8a6030', [[12, 7], [5, 8], [12, 11], [6, 14]]); break;
    case 'bow': ['#ff6a6a', '#ffd24a', '#6ae08a', '#7a8cff'].forEach((c, i) => {
      x.fillStyle = c;
      for (let a = 0; a <= 24; a++) { const th = Math.PI * (a / 24), r = 6.4 - i * 1.15; x.fillRect(Math.round(8.5 - Math.cos(th) * r), Math.round(12 - Math.sin(th) * r), 1, 1); }
    }); break;
    default:
  }
}
