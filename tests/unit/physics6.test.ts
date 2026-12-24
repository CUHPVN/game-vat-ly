import { describe, expect, it } from 'vitest';
import type { Sim } from '../../src/core/sim';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { BapBenhSim } from '../../src/games/bap-benh/sim';
import { CapQuangSim, N1 } from '../../src/games/cap-quang/sim';
import { ChemMauSim } from '../../src/games/chem-mau/sim';
import { C, GuongDoiSim } from '../../src/games/guong-doi/sim';
import { NupBongSim } from '../../src/games/nup-bong/sim';
import { F, imageDist, SanAnhSim } from '../../src/games/san-anh/sim';
import { SALT, TauNgamSim } from '../../src/games/tau-ngam/sim';
import { G, ThaHangSim } from '../../src/games/tha-hang/sim';
import { DT, make } from '../play';

const input = (p: Partial<Input>): Input => ({ ...IDLE_INPUT, ...p });
const run = (s: Sim, n: number, p: Partial<Input> = {}): void => { for (let i = 0; i < n && s.phase === 'playing' && !s.choice; i++) s.update(DT, input(p)); };

describe('vùng tối', () => {
  const lamp = (wide: number) => ({ x: 200, y: 285, ax: 200, ay: 200, bx: 200, by: 400, k: 0.5, way: 1 as const, v: 0, wide, r: 400 });
  it('sau vật chắn là vùng tối, đi vòng ra ngoài thì sáng', () => {
    const s = make('nup-bong', NupBongSim);
    s.crates = [{ x: 300, y: 285, w: 60, h: 60 }];
    s.lamps = [lamp(0)];
    expect(s.lightAt(420, 285)).toBe(0);
    expect(s.lightAt(300, 420)).toBeGreaterThan(0.2);
    // Mép bóng: tia từ đèn qua góc thùng (270, 315) tới x = 420 ở độ cao 285 + 30·220/70
    const edge = 285 + (30 * 220) / 70;
    expect(s.lightAt(420, edge - 3)).toBe(0);
    expect(s.lightAt(420, edge + 3)).toBeGreaterThan(0.2);
  });
  it('nguồn sáng rộng có vùng tối không hoàn toàn', () => {
    const s = make('nup-bong', NupBongSim);
    s.crates = [{ x: 300, y: 285, w: 60, h: 60 }];
    s.lamps = [lamp(30)];
    const at = [285, 330, 360, 380, 400, 430, 460].map((y) => s.lightAt(420, y));
    const full = s.lightAt(420, 480);
    expect(at[0]).toBe(0);
    expect(at.some((v) => v > 0.02 && v < full * 0.75)).toBe(true);
  });
});

describe('ảnh qua gương phẳng', () => {
  it('ảnh và vật đối xứng qua gương dù gương quay hướng nào', () => {
    const s = make('guong-doi', GuongDoiSim);
    for (const ang of [Math.PI, 0.4, 2.2]) {
      s.ang = ang;
      const p = { u: 70, v: 90 };
      const a = s.world(p); const b = s.world(p, true); const m = s.world({ u: 70, v: 0 });
      expect((a.x + b.x) / 2).toBeCloseTo(m.x, 6);
      expect((a.y + b.y) / 2).toBeCloseTo(m.y, 6);
      expect(Math.hypot(a.x - m.x, a.y - m.y)).toBeCloseTo(90, 6);
      // Đường nối vật với ảnh vuông góc với mặt gương
      expect((a.x - b.x) * (m.x - C.x) + (a.y - b.y) * (m.y - C.y)).toBeCloseTo(0, 6);
      const back = s.local(a.x, a.y);
      expect(back.u).toBeCloseTo(70, 6); expect(back.v).toBeCloseTo(90, 6);
    }
  });
});

describe('lực đẩy Archimedes', () => {
  it('F_A = d·V, nước mặn đẩy mạnh hơn, không phụ thuộc độ sâu', () => {
    const s = make('tau-ngam', TauNgamSim);
    s.y = 300; const a = s.lift; s.y = 800;
    expect(s.lift).toBe(a);
    s.y = SALT + 100; expect(s.lift).toBeGreaterThan(a);
    s.vol = 1.2; expect(s.lift).toBeCloseTo(1.2 * s.dens(), 9);
  });
  it('xả nước thì nổi, lấy nước vào thì chìm, chở quá nặng thì không nổi được', () => {
    const go = (btnDown: boolean, load: number): number => {
      const s = make('tau-ngam', TauNgamSim);
      s.foes = []; s.loot = []; s.y = 500; s.tank = 1;
      s.cargo = Array.from({ length: load }, () => 'vang' as const);
      run(s, 120, { btnDown });
      return s.y;
    };
    expect(go(true, 0)).toBeLessThan(400);
    expect(go(false, 0)).toBeGreaterThan(600);
    expect(go(true, 5)).toBeGreaterThan(500);
  });
  it('chở đúng sức thì xả hết nước vẫn nổi', () => {
    const s = make('tau-ngam', TauNgamSim);
    s.y = 500; s.tank = 0;
    s.cargo = Array.from({ length: s.cap }, () => 'so' as const);
    expect(s.lift).toBeGreaterThan(s.weight);
  });
});

describe('moment lực', () => {
  it('nhẹ ngồi xa cân được nặng ngồi gần', () => {
    const s = make('bap-benh', BapBenhSim);
    const put = (w: number, cell: number): void => { s.riders.push({ kind: 'da', w, cell, y: 0, vy: 0, on: true }); };
    put(6, -1); put(1, 6);
    expect(s.moment).toBe(0);
    expect(s.side(1)).toBe(6); expect(s.side(-1)).toBe(6);
    s.piv = 1; // dời trục là đổi mọi cánh tay đòn
    expect(s.moment).toBe(6 * -2 + 5);
  });
});

describe('phản xạ toàn phần', () => {
  it('góc tới hạn và bán kính cong nhỏ nhất khớp nhau', () => {
    const s = make('cap-quang', CapQuangSim);
    expect(Math.sin(s.critical)).toBeCloseTo(s.n2 / N1, 9);
    const a = 4.2; const R = s.minR;
    expect((R - a) / (R + a)).toBeCloseTo(s.n2 / N1, 9);
    const old = R; s.n2 -= 0.1;
    expect(s.minR).toBeLessThan(old);
  });
  it('kéo thẳng không rò, bẻ gập thì rò', () => {
    const go = (path: [number, number][]): number => {
      const s = make('cap-quang', CapQuangSim);
      s.rocks = []; s.houses = [];
      s.update(DT, input({ x: 82, y: 292, btnDown: true, btnPressed: true }));
      let low = 1;
      for (const [x, y] of path) for (let i = 0; i < 45; i++) { s.houses = []; s.update(DT, input({ x, y, btnDown: true })); if (s.drawing) low = s.sig; }
      return low;
    };
    expect(go([[420, 292]])).toBe(1);
    expect(go([[420, 292], [300, 280]])).toBeLessThan(0.9);
  });
});

describe('màu của vật', () => {
  it('đổi đèn là đổi màu, quả mực lúc nào cũng đen', () => {
    const s = make('chem-mau', ChemMauSim);
    s.lamp = 4;
    expect(s.seen(6)).toBe(4); // quả vàng dưới đèn đỏ trông đỏ
    expect(s.seen(2)).toBe(0); // quả lục trông đen
    s.lamp = 7;
    for (let c = 0; c < 8; c++) expect(s.seen(c)).toBe(c);
    for (let l = 0; l < 8; l++) { s.lamp = l; expect(s.seen(0)).toBe(0); }
    s.lamp = 1; s.torch = 1;
    expect(s.seen(6)).toBe(6);
  });
});

describe('thấu kính', () => {
  it("1/f = 1/d + 1/d', vật càng gần ảnh càng xa thấu kính", () => {
    for (const d of [1.2, 3, 9]) expect(1 / d + 1000 / imageDist(d)).toBeCloseTo(1 / F, 9);
    expect(imageDist(1.2)).toBeGreaterThan(imageDist(3));
    expect(imageDist(1e6)).toBeCloseTo(50, 3);
  });
  it('phim đúng chỗ thì nét nhất', () => {
    const s = make('san-anh', SanAnhSim);
    const q = { kind: 'te' as const, x: 480, x0: 480, d: 2, v: 0, ph: 0, life: 9, gone: 0, dash: false };
    s.film = imageDist(2); expect(s.sharp(q)).toBeCloseTo(1, 9);
    s.film += 0.3; expect(s.sharp(q)).toBeLessThan(0.4);
  });
});

describe('ném ngang', () => {
  it('rơi đúng t = √(2H/g) và L = v·t', () => {
    const s = make('tha-hang', ThaHangSim);
    s.sites = []; s.poles = []; s.birds = [];
    const y0 = s.y + 22; const x0 = s.x;
    s.update(DT, input({ btnDown: true, btnPressed: true }));
    const p = s.packs[0];
    let n = 1;
    while (p.y < 440 && n < 400) { s.sites = []; s.poles = []; s.birds = []; s.update(DT, input({})); n += 1; }
    const t = Math.sqrt((2 * (p.y - y0)) / G);
    expect(n * DT).toBeCloseTo(t, 1);
    expect(p.x - x0).toBeCloseTo(s.v * t, -1);
    // Thùng hàng luôn ở ngay dưới máy bay
    expect(Math.abs(p.x - s.x)).toBeLessThan(6);
  });
  it('thời gian rơi không phụ thuộc tốc độ', () => {
    const s = make('tha-hang', ThaHangSim);
    const t = s.fallTime(100, 470); s.v = 400;
    expect(s.fallTime(100, 470)).toBe(t);
    expect(s.range(100, 470)).toBeCloseTo(400 * t, 6);
  });
});
