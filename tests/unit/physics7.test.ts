import { describe, expect, it } from 'vitest';
import type { Sim } from '../../src/core/sim';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { CaNocSim, FAT, SLIM } from '../../src/games/ca-noc/sim';
import { ChimChumSim } from '../../src/games/chim-chum/sim';
import { DayChuyenSim } from '../../src/games/day-chuyen/sim';
import { LanXanhSim, SPEED } from '../../src/games/lan-xanh/sim';
import { MUZZLE, SungGiatSim } from '../../src/games/sung-giat/sim';
import { TruyNaSim } from '../../src/games/truy-na/sim';
import { VoDapSim } from '../../src/games/vo-dap/sim';
import { HARD, SOFT, VoiGuocSim } from '../../src/games/voi-guoc/sim';
import { DT, make } from '../play';

const input = (p: Partial<Input>): Input => ({ ...IDLE_INPUT, ...p });
const run = (s: Sim, n: number, p: Partial<Input> = {}): void => { for (let i = 0; i < n && s.phase === 'playing' && !s.choice; i++) s.update(DT, input(p)); };

describe('lực cản của nước', () => {
  it('mặt cản lớn thì tốc độ đều nhỏ hơn, theo căn bậc hai của diện tích', () => {
    const top = (puff: boolean): number => { const s = make('ca-noc', CaNocSim); s.puff = puff; return s.top; };
    expect(top(false) / top(true)).toBeCloseTo(Math.sqrt(FAT / SLIM), 5);
  });
  it('đang lao nhanh mà phồng lên thì chậm lại nhanh hơn', () => {
    const slow = (puff: boolean): number => {
      const s = make('ca-noc', CaNocSim);
      s.x = 300; s.y = 290; s.vx = 320; s.safe = 99;
      run(s, 15, { x: s.x + 600, y: 290, usingPointer: true, btnDown: puff });
      return s.vx;
    };
    expect(slow(true)).toBeLessThan(slow(false) * 0.7);
  });
});

describe('tốc độ', () => {
  it('đi đều với tốc độ trong khoảng xanh thì tới ngã tư gặp đèn xanh', () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = make('lan-xanh', LanXanhSim, seed);
      for (const [lo, hi] of s.windows()) for (const k of [0.05, 0.5, 0.95]) {
        const l = s.light; const t = s.t + s.dist / (lo + (hi - lo) * k);
        expect((t + l.off) % l.T).toBeLessThan(l.on);
      }
    }
  });
  it('tốc độ các xe đúng bảng 8.2 trong sách', () => expect(SPEED).toEqual({ xedap: 4, xemay: 7, oto: 14 }));
});

describe('áp suất', () => {
  it('p = F : S, guốc nhỏ hơn ván trăm lần thì áp suất lớn gấp trăm', () => {
    const s = make('voi-guoc', VoiGuocSim);
    s.heel = false; const flat = s.press(0);
    s.heel = true; const heel = s.press(0);
    expect(flat).toBeCloseTo(30, 6);
    expect(heel / flat).toBeCloseTo(100, 6);
    expect(heel).toBeGreaterThan(HARD.go);
    expect(flat).toBeLessThan(SOFT);
  });
  it('áp suất chất lỏng tỉ lệ với độ sâu và bằng 0 ở trên mặt nước', () => {
    const s = make('vo-dap', VoDapSim);
    s.water = 200;
    expect(s.press(150)).toBe(0);
    expect(s.press(400) / s.press(300)).toBeCloseTo(2, 6);
    // 10 m nước ứng với 100 kPa
    expect(s.press(300)).toBeCloseTo(100, 6);
  });
  it('lỗ ở sâu phun mạnh hơn', () => {
    const s = make('vo-dap', VoDapSim);
    s.water = 200;
    const leak = (y: number) => ({ x: 300, y, size: 1, state: 'ro' as const, t: 1, fix: 0, hold: 0 });
    expect(s.jet(leak(400))).toBeGreaterThan(s.jet(leak(260)));
  });
});

describe('truyền nhiệt', () => {
  it('nhiệt đi từ con nóng sang con lạnh, hai bên bằng nhau thì thôi', () => {
    const s = make('chim-chum', ChimChumSim);
    for (const c of s.cells) if (c.bird) c.bird.T = 37;
    const mid = s.cells.findIndex((c) => c.next.every((j) => j >= 0));
    expect(s.rate(mid).touch).toBeCloseTo(0, 9);
    s.cells[mid].bird!.T = 40;
    expect(s.rate(mid).touch).toBeLessThan(0);
    expect(s.rate(s.cells[mid].next[0]).touch).toBeGreaterThan(0);
  });
  it('con ở giữa không mất nhiệt cho gió, con đón gió mất nhiều hơn con khuất gió', () => {
    const s = make('chim-chum', ChimChumSim);
    for (const c of s.cells) if (c.bird) c.bird.T = 37;
    s.gust = 0;
    const ux = Math.cos(s.wind); const uy = Math.sin(s.wind);
    const order = s.cells.map((c, i) => ({ i, k: (c.x - 480) * ux + (c.y - 292) * uy })).sort((a, b) => a.k - b.k);
    const mid = s.cells.findIndex((c) => c.next.every((j) => j >= 0));
    expect(s.rate(mid).wind).toBeCloseTo(0, 9);
    expect(s.rate(order[order.length - 1].i).wind).toBeLessThan(s.rate(order[0].i).wind);
  });
});

describe('kính lúp', () => {
  it('G = 25 : f và kính mạnh thì vùng nhìn hẹp lại', () => {
    const s = make('truy-na', TruyNaSim);
    s.lift = 1;
    expect(s.zoom).toBeCloseTo(3, 6);
    expect(25 / s.f).toBeCloseTo(3, 6);
    const wide = s.field;
    s.use = 1;
    expect(25 / s.f).toBeCloseTo(6, 6);
    expect(s.field).toBeCloseTo(wide / 2, 6);
  });
});

describe('động lượng', () => {
  it('bắn thường, bắn nặng hay bắn chùm thì tổng động lượng vẫn không đổi', () => {
    for (const spread of [1, 3]) for (const hold of [2, 60]) {
      const s = make('sung-giat', SungGiatSim);
      s.spread = spread; s.ammo = 8; s.vx = 40; s.vy = -25; s.foes = []; s.cells = []; s.safe = 99;
      run(s, 1, { x: s.x + 200, y: s.y + 90, usingPointer: true });
      const v0 = [s.vx, s.vy];
      let i = 0;
      while (!s.shots.length && i++ < 120) run(s, 1, { x: s.x + 200, y: s.y + 90, usingPointer: true, btnDown: i < hold, btnPressed: i === 1, btnReleased: i === hold });
      expect(s.shots.length).toBeGreaterThan(0);
      // Trước khi bắn, cả người lẫn đạn cùng trôi với vận tốc v0
      const m = s.shots.reduce((a, q) => a + q.m, 0);
      const px = s.M * s.vx + s.shots.reduce((a, q) => a + q.m * q.vx, 0);
      const py = s.M * s.vy + s.shots.reduce((a, q) => a + q.m * q.vy, 0);
      expect(px).toBeCloseTo((s.M + m) * v0[0], 3);
      expect(py).toBeCloseTo((s.M + m) * v0[1], 3);
    }
  });
  it('độ giật V = m·v : M', () => { const s = make('sung-giat', SungGiatSim); expect(s.recoil()).toBeCloseTo((s.m * MUZZLE) / s.M, 9); });
});

describe('phản ứng dây chuyền', () => {
  /** Xếp `n` hạt nhân thành đám có khoảng cách `gap` rồi bắn neutron vào giữa. */
  const fire = (gap: number, seed: number): number => {
    const s = make('day-chuyen', DayChuyenSim, seed);
    s.rods = []; s.x = 480; s.y = 265;
    s.cores = [];
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) s.cores.push({ x: 480 + i * gap, y: 265 + j * gap + (i % 2) * gap * 0.3, vx: 0, vy: 0, dead: false, a: 0, t: 0 });
    s.left = 9; s.need = 999;
    run(s, 1, { x: 480, y: 265, usingPointer: true, btnDown: true, btnPressed: true });
    run(s, 1, { x: 480, y: 265, usingPointer: true });
    let best = 0;
    for (let i = 0; i < 400 && s.mode === 'no'; i++) { run(s, 1, { x: 480, y: 265, usingPointer: true }); best = Math.max(best, s.split); }
    return best;
  };
  it('hạt dày thì lan rộng, hạt thưa thì tắt sớm', () => {
    const total = (gap: number): number => { let n = 0; for (const seed of [1, 2, 3, 4, 5]) n += fire(gap, seed); return n / 5; };
    const dense = total(28); const thin = total(95);
    expect(dense).toBeGreaterThan(thin * 1.8);
  });
});
