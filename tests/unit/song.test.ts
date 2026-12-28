import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/big/ba-giong/levels';
import { begin, DX, listen, move, parse, solve, type State } from '../../src/big/ba-giong/rules';
import { draw, VOICE } from '../../src/big/ba-giong/waves';

const U = 60;
const scene = (map: string[], time: number, u = U) => {
  const lv = parse({ name: '', map });
  const rays = listen(lv, [], 0).rays;
  return { lv, rays, d: draw(lv, [], rays, u, (i) => [((i % lv.w) + 0.5) * u, (((i / lv.w) | 0) + 0.5) * u], time) };
};
/** Bốn góc: đài ở bên trái, gương ở giữa, loa ở trên hoặc dưới; và chiều ngược lại. */
const CORNER: [string, string[], number][] = [
  ['\\ phải rồi xuống', ['#####', '>.\\.#', '#...#', '##7##'], 1], ['/ phải rồi lên', ['##7##', '#...#', '>./.#', '#####'], -1],
  ['\\ trái rồi lên', ['##7##', '#...#', '#.\\.<', '#####'], 1], ['/ trái rồi xuống', ['#####', '#./.<', '#...#', '##7##'], -1],
  ['\\ xuống rồi phải', ['##v##', '#...#', '#.\\.7', '#####'], 1], ['/ lên rồi phải', ['#####', '#./.7', '#...#', '##^##'], -1],
];

describe('đường sóng của Ba Giọng', () => {
  it.each(CORNER)('gương %s: sóng tới và sóng dội chạm nhau ngay trên mặt gương', (_, map, tilt) => {
    for (let t = 0; t < 1; t += 0.07) for (const u of [46, 60]) {
      const { lv, rays, d } = scene(map, t, u);
      expect(rays).toHaveLength(2);
      expect(d.strands).toHaveLength(6);
      const m = lv.mirror.findIndex((x) => x > 0);
      const cx = ((m % lv.w) + 0.5) * u; const cy = (((m / lv.w) | 0) + 0.5) * u;
      for (let k = 0; k < 3; k++) {
        const [a, b] = d.strands.filter((s) => s.voice === k).map((s) => s.pts);
        const end = a.slice(-2); const start = b.slice(0, 2);
        expect(Math.hypot(end[0] - start[0], end[1] - start[1])).toBeLessThan(0.1);
        // Nằm trên mặt gương, và trong phần kính
        expect(Math.abs((end[1] - cy) - tilt * (end[0] - cx))).toBeLessThan(0.1);
        expect(Math.abs(end[0] - cx)).toBeLessThan(u * 0.3);
        // Không nét nào lọt sang sau gương
        for (const p of [a, b]) for (const q of [a, b]) for (let i = 0; i < p.length; i += 2) {
          const side = (x: number, y: number): number => (y - cy) - tilt * (x - cx);
          expect(side(p[i], p[i + 1]) * Math.sign(side(q === a ? a[0] : b[b.length - 2], q === a ? a[1] : b[b.length - 1]))).toBeGreaterThan(-2.5);
        }
      }
    }
  });
  it('đi xuống loa thì ba giọng xếp đúng thứ tự ba đèn T V B', () => {
    for (const map of [['#v#', '#.#', '#7#'], CORNER[0][1]]) {
      const { d } = scene(map, 0.3);
      const x = [0, 1, 2].map((k) => { const s = d.strands.filter((q) => q.voice === k).pop()?.pts ?? []; return s.filter((_, i) => i % 2 === 0).reduce((a, v) => a + v, 0) / (s.length / 2); });
      expect(x[0]).toBeLessThan(x[1] - 4); expect(x[1]).toBeLessThan(x[2] - 4);
    }
  });
  it('gương nửa: phần đi thẳng nối liền phần tới', () => {
    const { d, rays } = scene(['#####', '>.x.7', '#####'], 0.4);
    expect(rays).toHaveLength(3);
    for (let k = 0; k < 3; k++) {
      const s = d.strands.filter((q) => q.voice === k).map((q) => q.pts);
      const near = s.slice(1).map((p) => Math.hypot(p[0] - s[0][s[0].length - 2], p[1] - s[0][s[0].length - 1]));
      expect(Math.max(...near)).toBeLessThan(0.1);
    }
  });
  it('hai đường cắt nhau: đường dọc ngắt đúng dưới đường ngang, đường ngang liền mạch', () => {
    const { d } = scene(['##v##', '#...#', '>...7', '#...#', '##7##'], 0.2);
    expect(d.rails).toHaveLength(2);
    expect(d.strands).toHaveLength(9);
    const band = [2.5 * U - U * 0.25, 2.5 * U + U * 0.25];
    for (const { pts } of d.strands) {
      const flat = Math.abs(pts[0] - pts[pts.length - 2]) > Math.abs(pts[1] - pts[pts.length - 1]);
      if (!flat) for (let i = 1; i < pts.length; i += 2) expect(pts[i] > band[0] && pts[i] < band[1]).toBe(false);
      else expect(pts[pts.length - 2] - pts[0]).toBeGreaterThan(3 * U);
    }
  });
  it('ba giọng không đè lên nhau ở mọi cỡ ô', () => {
    for (const u of [40, 46, 52, 62]) {
      const { d } = scene(['########', '>......7', '########'], 0.37, u);
      const range = [0, 1, 2].map((k) => { const y = (d.strands.find((s) => s.voice === k)?.pts ?? []).filter((_, i) => i % 2); return [Math.min(...y), Math.max(...y)]; });
      for (let k = 0; k < 2; k++) expect(range[k + 1][0] - range[k][1], `ô ${u}, giọng ${VOICE[k].name}`).toBeGreaterThan(2.6);
    }
  });
  it('trong 20 level, đi hết lời giải: không có hai đường cùng chiều hay ngược chiều chồng lên nhau', () => {
    const bad: string[] = [];
    LEVELS.forEach((l, n) => {
      const lv = parse(l.raw);
      const r = solve(lv);
      let s: State = begin(lv);
      const path = 'path' in r ? r.path : [];
      for (const d of [-1, ...path]) {
        if (d >= 0) s = move(lv, s, d) ?? s;
        const used = new Map<string, number>();
        for (const q of listen(lv, s.at, s.open).rays) {
          const step = (DX[q.dir] ? 1 : lv.w) * (q.to > q.from ? 1 : -1);
          for (let c = q.from + step; c !== q.to; c += step) { const key = `${c}${DX[q.dir] ? 'n' : 'd'}`; if (used.has(key)) bad.push(`level ${n + 1} ô ${c}`); used.set(key, 1); }
        }
      }
    });
    expect([...new Set(bad)]).toEqual([]);
  });
});
