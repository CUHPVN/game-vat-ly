import { describe, expect, it } from 'vitest';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { BaiVectoSim, type Card } from '../../src/games/bai-vecto/sim';
import { BayNhieuSim } from '../../src/games/bay-nhieu/sim';
import { BepDienSim, DISHES } from '../../src/games/bep-dien/sim';
import { ChaiHatSim, airOf, freqOf } from '../../src/games/chai-hat/sim';
import { type Board, type Bot, type Car, CoNamChamSim, push, strike, zap } from '../../src/games/co-nam-cham/sim';
import { DanhLuaSim } from '../../src/games/danh-lua/sim';
import { DoanElectronSim } from '../../src/games/doan-electron/sim';
import { EchSongSim } from '../../src/games/ech-song/sim';
import { GiuNhipSim } from '../../src/games/giu-nhip/sim';
import { ITEMS } from '../../src/games/hai-quan/sim';
import { PhuSongSim, type Tower } from '../../src/games/phu-song/sim';
import { join } from '../../src/games/san-dien/sim';
import { show, value } from '../../src/games/tiem-vong-mau/sim';
import { type Dev, VuonDienSim } from '../../src/games/vuon-dien/sim';
import { VuonDuSim } from '../../src/games/vuon-du/sim';
import { BOT, type Gate, TOP, VuotAiSim } from '../../src/games/vuot-ai/sim';
import { DT, make } from '../play';

const press = (p: Partial<Input> = {}): Input => ({ ...IDLE_INPUT, ...p });

describe('Vườn Điện: mỗi luống là một mạch nối tiếp', () => {
  const dev = (kind: Dev['kind'], col: number): Dev => ({ kind, row: 0, col, hp: 100, cd: 0, act: 0, lv: 1 });
  it('I = U/R, thêm máy thì dòng giảm, thêm pin thì dòng tăng', () => {
    const s = make('vuon-dien', VuonDienSim);
    s.devs = [dev('bep', 0)];
    expect(s.I(0)).toBeCloseTo(3, 6);
    s.devs.push(dev('den', 1));
    expect(s.I(0)).toBeCloseTo(1.2, 6);
    s.devs.push(dev('pin', 2));
    expect(s.I(0)).toBeCloseTo(2.4, 6);
  });
  it('đứt một máy thì cả luống tắt, luống khác không sao', () => {
    const s = make('vuon-dien', VuonDienSim);
    s.devs = [dev('bep', 0), dev('den', 1), { ...dev('bep', 0), row: 1 }];
    s.devs[1].hp = 0;
    expect(s.I(0)).toBe(0);
    expect(s.I(1)).toBeCloseTo(3, 6);
  });
});

describe('Bài Véctơ: cộng véctơ của mạch RLC nối tiếp', () => {
  const card = (k: Card['k'], v: number, id = v): Card => ({ id, k, v, x: 0, y: 0 });
  it('vuông góc thì theo Pytago', () => {
    const r = make('bai-vecto', BaiVectoSim).evaluate([card('R', 3), card('L', 4)]);
    expect(r?.len).toBeCloseTo(5, 6);
    expect(r?.kind).toBe('dep');
  });
  it('L bằng C thì chỉ còn R: cộng hưởng', () => {
    const r = make('bai-vecto', BaiVectoSim).evaluate([card('R', 6), card('L', 4), card('C', 4, 9)]);
    expect(r?.len).toBeCloseTo(6, 6);
    expect(r?.kind).toBe('cong');
  });
});

describe('San Điện: nối hai tụ', () => {
  it('điện tích được bảo toàn, hiệu điện thế bằng nhau', () => {
    const C = [1, 3];
    const U = join(C, [12, 4], { a: 0, b: 1, flip: false });
    expect(U[0]).toBeCloseTo(U[1], 9);
    expect(C[0] * U[0] + C[1] * U[1]).toBeCloseTo(24, 9);
  });
  it('nối ngược cực thì điện tích trừ nhau, bằng nhau thì về 0', () => {
    expect(join([2, 2], [5, 5], { a: 0, b: 1, flip: true })[0]).toBeCloseTo(0, 9);
  });
  it('năng lượng lúc sau không bao giờ lớn hơn lúc trước', () => {
    const E = (C: number[], U: number[]): number => C.reduce((q, c, i) => q + 0.5 * c * U[i] ** 2, 0);
    for (const U of [[12, 0], [3, 9], [7, 6.5]]) expect(E([1, 2], join([1, 2], U, { a: 0, b: 1, flip: false }))).toBeLessThanOrEqual(E([1, 2], U) + 1e-9);
  });
});

describe('Tiệm Vòng Màu: mã màu điện trở', () => {
  it('vàng tím đỏ là 4,7 kΩ', () => {
    expect(value([4, 7, 2])).toBe(4700);
    expect(show(4700)).toBe('4,7 kΩ');
  });
  it('nâu đen đen là 10 Ω', () => expect(value([1, 0, 0])).toBe(10));
});

describe('Giữ Nhịp 50: cân bằng công suất', () => {
  const after = (extra: number): number => {
    const s = make('giu-nhip', GiuNhipSim);
    for (let i = 0; i < 90; i++) {
      s.out = [s.net(s.t) + extra, 0, 0];
      s.want = [...s.out];
      s.update(DT, press());
    }
    return s.f;
  };
  it('phát nhiều hơn dùng thì tần số tăng, ít hơn thì giảm', () => {
    expect(after(90)).toBeGreaterThan(50.1);
    expect(after(-90)).toBeLessThan(49.9);
    expect(after(0)).toBeCloseTo(50, 1);
  });
});

describe('Tín Hiệu Vượt Ải: lọc theo tần số', () => {
  const s = make('vuot-ai', VuotAiSim);
  const gate = (k: Gate['k'], lo: number, hi: number): Gate => ({ x: 0, k, lo, hi, done: false, hit: 0, drift: 0, ph: 0 });
  it('L chặn tần số cao, C chặn tần số thấp', () => {
    expect(s.blocks(gate('L', 300, BOT), TOP + 40)).toBe(true);
    expect(s.blocks(gate('L', 300, BOT), 400)).toBe(false);
    expect(s.blocks(gate('C', TOP, 250), 400)).toBe(true);
    expect(s.blocks(gate('C', TOP, 250), 150)).toBe(false);
  });
  it('LC nối tiếp cho lọt khúc giữa, LC song song chặn đúng khúc giữa', () => {
    expect(s.blocks(gate('nt', 200, 340), 270)).toBe(false);
    expect(s.blocks(gate('ss', 200, 340), 270)).toBe(true);
    expect(s.blocks(gate('nt', 200, 340), 420)).toBe(true);
    expect(s.blocks(gate('ss', 200, 340), 420)).toBe(false);
  });
});

describe('Bầy Nhiễu: mạch LC tự dao động', () => {
  it('phải có cả L lẫn C, thêm L hoặc C thì chu kì dài ra', () => {
    const s = make('bay-nhieu', BayNhieuSim);
    s.gear.L = 0;
    s.gear.C = 1;
    expect(s.osc).toBe(false);
    s.gear.L = 1;
    expect(s.osc).toBe(true);
    const T = s.T;
    s.gear.L = 4;
    expect(s.T).toBeGreaterThan(T);
  });
});

describe('Hải Quan Tia: đồ vật và loại tia', () => {
  it('con vật thì ấm, dao súng thì là kim loại', () => {
    expect(ITEMS.meo.warm).toBe(true);
    expect(ITEMS.dao.metal).toBe(true);
    expect(ITEMS.dao.warm).toBe(false);
  });
});

describe('Dàn Chai Hát: cột khí và độ cao', () => {
  it('cột khí ngắn đi một nửa thì tần số gấp đôi, tức cao hơn một quãng tám', () => {
    expect(freqOf(airOf(12))).toBeCloseTo(2 * freqOf(airOf(0)), 6);
    expect(freqOf(100)).toBeCloseTo(2 * freqOf(200), 6);
  });
  it('rót thêm nước thì tiếng cao dần', () => {
    const s = make('chai-hat', ChaiHatSim);
    while (s.slide > 0 || !s.pouring) s.update(DT, press({ btnDown: s.slide <= 0, btnPressed: s.slide <= 0 }));
    const f = s.freq;
    for (let i = 0; i < 20; i++) s.update(DT, press({ btnDown: true }));
    expect(s.freq).toBeGreaterThan(f);
  });
});

describe('Cờ Nam Châm: lực từ', () => {
  const bot = (x: number, y: number, pole: 'N' | 'S', id = 1): Bot => ({ id, x, y, pole, hp: 2, big: false, dir: 2, px: x, py: y });
  const car = (x: number, y: number, pole: 'N' | 'S'): Car => ({ x, y, pole, moved: false, shot: false, stun: false, px: x, py: y });
  const board = (p: Partial<Board>): Board => ({ bots: [], cars: [], houses: [], holes: [], rocks: [], ...p });
  it('cùng cực đẩy ra xa, khác cực hút lại gần', () => {
    expect(push(car(2, 2, 'N'), bot(5, 2, 'N')).map((v) => v + 0)).toEqual([1, 0]);
    expect(push(car(2, 2, 'N'), bot(5, 2, 'S')).map((v) => v + 0)).toEqual([-1, 0]);
  });
  it('đẩy xuống hố là mất, đẩy vào nhau thì cả hai cùng sứt', () => {
    const c = car(2, 2, 'N');
    const a = board({ bots: [bot(4, 2, 'N')], cars: [c], holes: [{ x: 5, y: 2 }] });
    zap(a, c, a.bots[0], 1, []);
    expect(a.bots[0].hp).toBeLessThanOrEqual(0);
    const b = board({ bots: [bot(4, 2, 'N'), bot(5, 2, 'S', 2)], cars: [c] });
    zap(b, c, b.bots[0], 1, []);
    expect(b.bots.map((q) => q.hp)).toEqual([1, 1]);
  });
  it('xô lệch một ô thì cú đánh trượt khỏi nhà', () => {
    const c = car(4, 0, 'N');
    const b = board({ bots: [bot(4, 2, 'N')], cars: [c], houses: [{ x: 3, y: 2, on: true }] });
    zap(b, c, b.bots[0], 1, []);
    strike(b, b.bots[0], []);
    expect(b.houses[0].on).toBe(true);
  });
  it('tìm nước đi không làm thay đổi bàn cờ thật', () => {
    const s = make('co-nam-cham', CoNamChamSim);
    const was = JSON.stringify(s.board);
    s.think();
    expect(JSON.stringify(s.board)).toBe(was);
  });
});

describe('Vượn Đu Dây: con lắc', () => {
  it('dây dài gấp bốn thì chu kì gấp đôi', () => {
    const s = make('vuon-du', VuonDuSim);
    s.len = 100;
    const T = s.T;
    s.len = 400;
    expect(s.T).toBeCloseTo(2 * T, 6);
  });
  it('đi nhanh nhất gần đáy đường đu', () => {
    const s = make('vuon-du', VuonDuSim);
    let top = { v: 0, dx: 0 };
    for (let i = 0; i < 90 && s.on; i++) {
      s.update(DT, press({ btnDown: true, btnPressed: i === 0 }));
      const v = Math.hypot(s.vx, s.vy);
      if (v > top.v && s.vx > 0) top = { v, dx: s.x - s.on.x };
    }
    expect(top.v).toBeGreaterThan(250);
    expect(Math.abs(top.dx)).toBeLessThan(70);
  });
});

describe('Ếch Cưỡi Sóng: sóng chạy', () => {
  const s = make('ech-song', EchSongSim);
  const z = s.zones.find((q) => q.A > 0);
  it('hai lá cách nhau một bước sóng luôn cùng pha, nửa bước sóng thì ngược pha', () => {
    if (!z) throw new Error('chưa có vùng sóng');
    for (const t of [0.3, 1.1, 2.7]) {
      s.t = t;
      expect(s.u(z.from + 2 + z.n)).toBeCloseTo(s.u(z.from + 2), 6);
      expect(s.u(z.from + 2 + z.n / 2)).toBeCloseTo(-s.u(z.from + 2), 6);
    }
  });
  it('ngọn sóng đi được λ·f lá mỗi giây', () => {
    if (!z) throw new Error('chưa có vùng sóng');
    s.t = 1;
    const a = s.u(z.from + 1);
    s.t = 1 + 1 / (z.n * z.f);
    expect(s.u(z.from + 2)).toBeCloseTo(a, 6);
  });
  it('trước chỗ mất lá luôn nhảy được đúng một bước sóng', () => {
    for (let seed = 1; seed < 30; seed++) {
      const q = make('ech-song', EchSongSim, seed);
      q.at = 260;
      for (let i = 0; i < 30; i++) q.update(DT, press());
      for (const p of q.pads.values()) if (p.gone && q.pads.has(p.i - 1 + q.zone(p.i).n)) expect(q.pad(p.i - 1 + q.zone(p.i).n).gone).toBe(false);
    }
  });
});

describe('Đoàn Electron: I = n·e·S·v', () => {
  it('đoạn dây hẹp thì đoàn chạy nhanh hơn', () => {
    const s = make('doan-electron', DoanElectronSim);
    const v = s.speed;
    s.necks = [{ x0: s.x - 10, x1: s.x + 10, lo: 200, hi: 300 }];
    expect(s.speed).toBeGreaterThan(v * 1.3);
  });
  it('cặp cổng nào cũng có ít nhất một cổng có lợi', () => {
    for (let seed = 1; seed < 40; seed++) {
      const s = make('doan-electron', DoanElectronSim, seed);
      for (let i = 0; i < s.gates.length; i += 2) expect(Math.max(s.apply(20, s.gates[i]), s.apply(20, s.gates[i + 1]))).toBeGreaterThan(20);
    }
  });
});

describe('Bếp Điện: A = P·t', () => {
  const cook = (P: number, minutes: number): BepDienSim => {
    const s = make('bep-dien', BepDienSim);
    s.pots[0] = { dish: { ...DISHES[1], E: 1e6 }, e: 0, p: P, smoke: 0, flash: 0 };
    for (let i = 0; i < minutes * 60; i++) s.update(DT, press());
    return s;
  };
  it('1000 W trong 6 phút bằng 2000 W trong 3 phút, đều là 100 Wh', () => {
    expect(cook(1000, 6).pots[0].e).toBeCloseTo(100, 3);
    expect(cook(2000, 3).pots[0].e).toBeCloseTo(100, 3);
    expect(cook(1000, 6).kwh).toBeCloseTo(0.1, 5);
  });
  it('tổng công suất quá aptomat một lúc thì nhảy', () => {
    const s = make('bep-dien', BepDienSim);
    for (let i = 0; i < 120 && s.dark <= 0; i++) { for (const q of s.pots) q.p = 2000; s.update(DT, press()); }
    expect(s.dark).toBeGreaterThan(0);
    expect(s.load).toBe(0);
  });
});

describe('Đánh Lửa: cuộn dây tự cảm', () => {
  const charge = (t: number): number => {
    const s = make('danh-lua', DanhLuaSim);
    for (let i = 0; i < Math.round(t / DT); i++) s.update(DT, press({ btnDown: true, btnPressed: i === 0 }));
    return s.I;
  };
  it('dòng tăng dần theo 1 − e^(−t/τ), sau một τ được khoảng 63%', () => {
    expect(charge(0.17)).toBeGreaterThan(0.58);
    expect(charge(0.17)).toBeLessThan(0.68);
    expect(charge(0.34)).toBeGreaterThan(charge(0.17));
  });
  it('nhả quá sớm thì tia yếu, xe không được đẩy', () => {
    const s = make('danh-lua', DanhLuaSim);
    for (let i = 0; i < 4; i++) s.update(DT, press({ btnDown: true, btnPressed: i === 0 }));
    const v = s.v;
    s.update(DT, press({ btnReleased: true }));
    expect(s.v).toBeLessThanOrEqual(v);
    expect(s.last).toBe('tia yếu');
  });
});

describe('Phủ Sóng: vùng phủ và nhiễu', () => {
  const tower = (x: number, ch: number): Tower => ({ x, y: 200, ch, boot: 0, load: 0 });
  it('cùng tần số chồng nhau thì nhiễu, khác tần số thì không, xa quá thì mất sóng', () => {
    const s = make('phu-song', PhuSongSim);
    expect(s.signal(250, 200, [tower(200, 0), tower(300, 0)]).sig).toBe('nhieu');
    expect(s.signal(250, 200, [tower(200, 0), tower(300, 1)]).sig).toBe('tot');
    expect(s.signal(250, 200, [tower(500, 0)]).sig).toBe('xa');
  });
});
