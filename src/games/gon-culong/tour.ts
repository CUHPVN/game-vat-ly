import { drag, type Spot, type Tour } from '../../tour/types';
import type { GonSim } from './sim';

const memo = new WeakMap<GonSim, { key: string; spot: Spot }>();
/** Thử nhẩm các cú đánh rồi chỉ cú tới gần lỗ nhất. */
const shot = (s: GonSim): Spot | null => {
  if (s.moving || s.sink > 0) return null;
  const { ball, cup } = s;
  const key = `${cup.x},${cup.y},${ball.x.toFixed(1)},${ball.y.toFixed(1)},${ball.sign}`;
  const old = memo.get(s);
  if (old?.key === key) return old.spot;
  let low = Infinity; let a = 0; let v = 300;
  for (let i = 0; i < 48; i++) for (let w = 110; w <= 680; w += 63) {
    const an = (i / 48) * Math.PI * 2;
    const q = { ...ball, vx: Math.cos(an) * w, vy: Math.sin(an) * w };
    let d = 0;
    for (let k = 0; k < 130; k++) { if (s.move(q, 1 / 40) === 'cup') { d = -100 + k * 0.1; break; } if (q.vx === 0 && q.vy === 0) break; }
    if (!d) d = Math.hypot(q.x - cup.x, q.y - cup.y);
    const pull = w / 3.6 + 14; const px = ball.x - Math.cos(an) * pull; const py = ball.y - Math.sin(an) * pull;
    if (px < 20 || px > 940 || py < 60 || py > 525) d += 400;
    if (d < low) { low = d; a = an; v = w; }
  }
  const pull = v / 3.6 + 14;
  const spot = drag([ball.x, ball.y], [ball.x - Math.cos(a) * pull, ball.y - Math.sin(a) * pull]);
  memo.set(s, { key, spot });
  return spot;
};
export const TOUR: Tour<GonSim> = [
  { say: 'Kéo ngược từ quả bóng rồi nhả. Kéo càng dài đánh càng mạnh', at: shot, done: (s) => s.moving },
];
