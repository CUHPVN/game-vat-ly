import { B, DX, DY, type Level, type Ray, T, V } from './rules';

/** Ba giọng khác nhau cả màu lẫn bước sóng, nên không phân biệt được màu vẫn đọc được. */
export const VOICE = [
  { bit: T, color: '#FF7A59', wave: 30, amp: 4, name: 'T' },
  { bit: V, color: '#FFD24A', wave: 15, amp: 3.2, name: 'V' },
  { bit: B, color: '#5FD6E8', wave: 7.5, amp: 2.3, name: 'B' },
];
/** Nét sóng dày bao nhiêu. */
export const THICK = 2.6;

/** Mọi thứ cần vẽ của các đường sóng, tính bằng điểm ảnh. Mỗi mảng số là một đường gấp khúc x, y, x, y… */
export interface Drawing {
  /** Dải nền tối dưới mỗi đường sóng, cùng một chiều quay để chồng lên nhau không bị thủng. */
  bands: number[][];
  strands: { voice: number; pts: number[] }[];
  /** Hai bên mép của đường đi bên trên, ở chỗ hai đường cắt nhau. */
  rails: number[][];
  /** Chỗ từng giọng chạm mặt gương. */
  touches: { voice: number; x: number; y: number }[];
}

/** 1 với gương '\', -1 với gương '/', 0 khi không có gương. */
const tilt = (lv: Level, i: number): number => (lv.mirror[i] ? (lv.mirror[i] % 2 ? -1 : 1) : 0);

/**
 * Đường sóng nằm ngang thì Trầm ở trên, đi xuống thì Trầm ở bên trái: cùng thứ tự T V B với ba đèn trên loa.
 * Gương '/' lật thứ tự đó, đúng như gương thật; gương '\' thì giữ nguyên.
 */
export function draw(lv: Level, boxes: readonly number[], rays: readonly Ray[], u: number, at: (cell: number) => [number, number], time: number): Drawing {
  const out: Drawing = { bands: [], strands: [], rails: [], touches: [] };
  const lane = u * 0.165;
  const half = u * 0.25;
  const swing = Math.min(1, (lane - THICK - 0.4) / (VOICE[0].amp + VOICE[1].amp));
  const step = (r: Ray): number => (DX[r.dir] ? 1 : lv.w);
  const inside = (r: Ray, cell: number): boolean => {
    const lo = Math.min(r.from, r.to); const hi = Math.max(r.from, r.to);
    return cell > lo && cell < hi && (cell - lo) % step(r) === 0;
  };
  const flat = rays.filter((r) => DX[r.dir]);
  const crossed = new Set<number>();
  for (const r of rays) {
    const [fx, fy] = at(r.from);
    const dx = DX[r.dir]; const dy = DY[r.dir];
    const go = dx + dy;
    const cells = Math.abs(r.to - r.from) / step(r);
    const far = cells * u;
    const m0 = tilt(lv, r.from); const m1 = tilt(lv, r.to);
    const a0 = m0 ? -half * 1.2 : lv.towers.some((t) => t.cell === r.from) ? 0.3 * u : 0;
    const a1 = m1 ? far + half * 1.2 : far - (boxes.includes(r.to) || lv.speakerAt[r.to] ? 0.3 : 0.5) * u;
    if (a1 - a0 < 2) continue;
    const put = (a: number, q: number): [number, number] => (dx ? [fx + dx * a, fy + q] : [fx + q, fy + dy * a]);

    // Dải nền, hai đầu vát theo mặt gương
    const end = (q: number, m: number, a: number, base: number): number => (m ? base + m * q * go : a);
    const band = [...put(end(-half, m0, a0, 0), -half), ...put(end(-half, m1, a1, far), -half), ...put(end(half, m1, a1, far), half), ...put(end(half, m0, a0, 0), half)];
    const area = (band[2] - band[0]) * (band[5] - band[1]) - (band[4] - band[0]) * (band[3] - band[1]);
    out.bands.push(area < 0 ? [band[6], band[7], band[4], band[5], band[2], band[3], band[0], band[1]] : band);

    // Chỗ cắt nhau: đường dọc chui xuống dưới đường ngang
    const gaps: number[] = [];
    if (dy) for (let k = 1; k < cells; k++) {
      const cell = r.from + (r.to > r.from ? k : -k) * lv.w;
      if (!flat.some((f) => inside(f, cell))) continue;
      gaps.push(k * u);
      if (crossed.has(cell)) continue;
      crossed.add(cell);
      const [x, y] = at(cell);
      for (const q of [-half, half]) out.rails.push([x - half - 3, y + q, x + half + 3, y + q]);
    }

    VOICE.forEach((v, k) => {
      if (!(r.set & v.bit)) return;
      const q = (a: number): number => r.side * ((k - 1) * lane + v.amp * swing * Math.sin(((r.run * u + a - time * 60) / v.wave) * Math.PI * 2));
      /** Đã sang phía bên kia mặt gương bao xa, theo chiều sóng đi. */
      const past = (a: number, m: number, base: number): number => a - base - m * q(a) * go;
      const d = v.wave / 12;
      let pts: number[] = [];
      const cut = (): void => { if (pts.length > 2) out.strands.push({ voice: k, pts }); pts = []; };
      /** Điểm chạm mặt gương nằm giữa hai lần lấy mẫu a và b. */
      const meet = (a: number, b: number, m: number, base: number): number => {
        for (let n = 0; n < 12; n++) { const c = (a + b) / 2; if (past(c, m, base) < 0) a = c; else b = c; }
        return (a + b) / 2;
      };
      let clear = !m0;
      let under = -1;
      for (let a = a0; ; a += d) {
        const last = a >= a1;
        if (last) a = a1;
        if (!clear) {
          if (past(a, m0, 0) < 0) { if (last) break; continue; }
          clear = true;
          pts.push(...put(...pair(meet(a - d, a, m0, 0), q)));
        }
        if (m1 && past(a, m1, far) >= 0) {
          const [x, y] = put(...pair(meet(a - d, a, m1, far), q));
          pts.push(x, y);
          out.touches.push({ voice: k, x, y });
          break;
        }
        const g = gaps.find((x) => Math.abs(a - x) < half) ?? -1;
        if (g >= 0) { if (pts.length) pts.push(...put(...pair(g - half, q))); cut(); } else {
          if (under >= 0) pts.push(...put(...pair(under + half, q)));
          pts.push(...put(...pair(a, q)));
        }
        under = g;
        if (last) break;
      }
      cut();
    });
  }
  return out;
}
const pair = (a: number, q: (a: number) => number): [number, number] => [a, q(a)];
