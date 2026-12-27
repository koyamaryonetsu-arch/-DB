// 容疑者の 顔（係A が 作る。それまでの 仮の 絵）
export function drawFace(c, name, mood, r) { c.fillStyle = '#4a4668'; c.beginPath(); c.arc(r.x + r.w / 2, r.y + r.h * 0.42, r.h * 0.22, 0, 7); c.fill(); c.beginPath(); c.ellipse(r.x + r.w / 2, r.y + r.h, r.h * 0.4, r.h * 0.32, 0, Math.PI, 0); c.fill(); }
