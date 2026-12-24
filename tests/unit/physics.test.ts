import { describe, expect, it } from 'vitest';
import { IDLE_INPUT } from '../../src/core/types';
import { CauTuSim, GROUND } from '../../src/games/cau-tu/sim';
import { BANDS, CongHuongSim } from '../../src/games/cong-huong/sim';
import { OhmSim, U, type Zone } from '../../src/games/dau-bai-ohm/sim';
import { DuSim } from '../../src/games/du-cat-canh/sim';
import { HaiDangSim } from '../../src/games/hai-dang/sim';
import { BATTERY, COLS, KhuPhoSim, type Wire } from '../../src/games/khu-pho/sim';
import { LuotSongSim } from '../../src/games/luot-song/sim';
import { NhayTuSim, RATED, U0 } from '../../src/games/nhay-tu/sim';
import { LissajousSim, type Part } from '../../src/games/trom-lissajous/sim';
import { DT, make } from '../play';

describe('Cẩu Từ: nam châm điện', () => {
  const near = (on: boolean, kind: 'vit' | 'dong'): number => {
    const s = make('cau-tu', CauTuSim);
    s.items = [];
    const it = s.spawn(kind, 400, 466);
    for (let i = 0; i < 90; i++) s.update(DT, { ...IDLE_INPUT, x: 400, y: 400, btnDown: on });
    return GROUND - it.r - it.y;
  };
  it('chỉ hút sắt, và chỉ khi có dòng điện', () => {
    expect(near(true, 'vit')).toBeGreaterThan(8);
    expect(near(false, 'vit')).toBeLessThan(5);
    expect(near(true, 'dong')).toBeLessThan(5);
  });
  it('thêm vòng dây, thêm pin thì mạnh hơn', () => {
    const s = make('cau-tu', CauTuSim);
    const { range, cap } = s;
    s.turns += 1;
    s.pins += 1;
    expect(s.range).toBeGreaterThan(range);
    expect(s.cap).toBeGreaterThan(cap);
  });
});

describe('Khu Phố Mất Điện: mạch kín', () => {
  /** Dựng vòng nhỏ 2×2 quanh nguồn: nguồn, cong, cong, ô `bottom`, cong. */
  const ring = (bottom: Wire, rot: number, house: boolean): KhuPhoSim => {
    const s = make('khu-pho', KhuPhoSim);
    const at = BATTERY.r * COLS + BATTERY.c;
    const set = (i: number, type: Wire, r: number): void => { s.grid[i] = { id: 900 + i, type, rot: r, house: null, drop: 0, lit: 0 }; };
    // rot của ô cong: 0 Bắc–Đông, 1 Đông–Nam, 2 Nam–Tây, 3 Tây–Bắc
    set(at + 1, 'L', 2);
    set(at + 1 + COLS, 'L', 3);
    set(at + COLS, bottom, rot);
    set(at - 1 + COLS, 'L', 0);
    set(at - 1, 'L', 1);
    if (house) s.grid[at + 1].house = { ttl: 30, max: 30 };
    s.trace();
    return s;
  };
  it('mạch kín có nhà thì sáng, không có nhà là đoản mạch, đứt một chỗ là hở', () => {
    expect(ring('I', 0, true).status).toBe('ok');
    expect(ring('I', 0, false).status).toBe('short');
    expect(ring('I', 1, true).status).toBe('open');
  });
  it('pin nối tiếp cùng chiều thì cộng, ngược chiều thì trừ', () => {
    expect(ring('P', 2, true).volts).toBe(9);
    expect(ring('P', 0, true).volts).toBe(3);
  });
  it('đoản mạch làm nổ cầu chì', () => {
    const s = ring('I', 0, false);
    s.closeSwitch();
    expect(s.lives).toBe(3);
  });
  it('nhà nào đang chờ cũng luôn có cách nối', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const s = make('khu-pho', KhuPhoSim, seed);
      const cells = new Set(s.findLoops().flat());
      s.grid.forEach((t, i) => { if (t.house) expect(cells.has(i)).toBe(true); });
    }
  });
});

describe('Đấu Bài Ôm: định luật Ohm', () => {
  const table = (list: [number, Zone][], fuse = 10): OhmSim => {
    const s = make('dau-bai-ohm', OhmSim);
    s.fuse = fuse;
    s.cards = list.map(([r, zone], id) => ({ id, r, zone, x: 0, y: 0 }));
    return s;
  };
  it('song song: dòng điện cộng lại, bằng U chia điện trở tương đương', () => {
    const s = table([[4, 'atk'], [6, 'atk'], [12, 'atk']]);
    expect(s.amps).toBeCloseTo(U / (1 / (1 / 4 + 1 / 6 + 1 / 12)));
    expect(s.amps).toBeCloseTo(6);
  });
  it('nối tiếp: điện trở cộng lại nên dòng tới người giảm', () => {
    const bare = table([]).incoming;
    const s = table([[12, 'def'], [24, 'def']]);
    expect(s.shield).toBe(36);
    expect(s.incoming).toBe(Math.round(s.enemyVolts / 38));
    expect(s.incoming).toBeLessThan(bare);
  });
  it('vượt cầu chì thì nổ, vừa khít thì ×1,5, biến trở tự chỉnh cho khít', () => {
    expect(table([[2, 'atk'], [2, 'atk']]).damage).toBe(0);
    expect(table([[3, 'atk'], [2, 'atk']]).damage).toBe(15);
    expect(table([[3, 'atk'], [0, 'atk']]).exact).toBe(true);
  });
});

describe('Hải Đăng Đêm Ma: cảm ứng điện từ', () => {
  const move = (path: (t: number) => number): number[] => {
    const s = make('hai-dang', HaiDangSim);
    const out: number[] = [];
    for (let i = 0; i < 90; i++) {
      s.update(DT, { ...IDLE_INPUT, x: 330 + 300 * path(i * DT) });
      out.push(s.light);
    }
    return out;
  };
  it('nam châm đứng yên trong cuộn dây thì đèn tắt', () => {
    expect(Math.abs(move(() => 0.8).at(-1) ?? 1)).toBeLessThan(0.02);
  });
  it('đẩy vào và rút ra cho dòng điện ngược chiều nhau', () => {
    expect(Math.max(...move((t) => t))).toBeGreaterThan(0.2);
    expect(Math.min(...move((t) => (t < 0.7 ? 1 : 1.7 - t)).slice(45))).toBeLessThan(-0.2);
  });
  it('đi nhanh hơn thì sáng hơn', () => {
    expect(Math.max(...move((t) => Math.min(1, t * 1.6)))).toBeGreaterThan(Math.max(...move((t) => t * 0.6)) * 1.5);
  });
});

describe('Đu Cất Cánh: cộng hưởng và tắt dần', () => {
  const swing = (when: 'dung' | 'sai' | 'khong'): number => {
    const s = make('du-cat-canh', DuSim);
    let last = 0;
    for (let i = 0; i < 8 * 60; i++) {
      const press = when === 'dung' ? last * s.om < 0 : when === 'sai' ? last * s.th < 0 : false;
      last = when === 'sai' ? s.th : s.om;
      s.update(DT, { ...IDLE_INPUT, btnDown: press, btnPressed: press });
    }
    return s.amp;
  };
  it('nhún đúng lúc đổi chiều thì biên độ lớn dần, không nhún thì tắt dần, sai nhịp còn tắt nhanh hơn', () => {
    expect(swing('dung')).toBeGreaterThan(0.8);
    expect(swing('khong')).toBeLessThan(0.4);
    expect(swing('sai')).toBeLessThan(swing('khong'));
  });
});

describe('Lướt Sóng Âm: tần số', () => {
  it('trùng tần số và biên độ thì sóng của bạn trùng khít các chấm mẫu', () => {
    const s = make('luot-song', LuotSongSim);
    const g = s.segs[3];
    s.f = g.f;
    s.a = g.a;
    for (const d of s.dots.filter((k) => k.x >= g.x0 && k.x <= g.x1)) expect(Math.abs(s.ghostY(g, d.x) - d.y)).toBeLessThan(6);
  });
});

describe('Tí Tụ Vượt Bão: nạp tụ', () => {
  it('nạp nhanh lúc đầu, chậm dần về sau, tụ lớn nạp lâu hơn', () => {
    expect(NhayTuSim.timeTo(4, 1)).toBeLessThan(NhayTuSim.timeTo(8, 1) - NhayTuSim.timeTo(4, 1));
    expect(NhayTuSim.timeTo(6, 1.5)).toBeCloseTo(NhayTuSim.timeTo(6, 1) * 1.5);
    expect(RATED).toBeLessThan(U0);
  });
  it('năng lượng nhảy tỉ lệ với C·U²', () => {
    expect(NhayTuSim.speed(8, 1) ** 2 / NhayTuSim.speed(4, 1) ** 2).toBeCloseTo(4);
    expect(NhayTuSim.speed(5, 1.5) ** 2 / NhayTuSim.speed(5, 1) ** 2).toBeCloseTo(1.5);
  });
  it('giữ quá lâu thì tụ bị đánh thủng', () => {
    const s = make('nhay-tu', NhayTuSim);
    for (let i = 0; i < 90; i++) s.update(DT, { ...IDLE_INPUT, btnDown: true, btnPressed: i === 0 });
    expect(s.lives).toBe(2);
  });
  it('mái nào cũng nhảy tới được mà không vượt điện áp định mức', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { pads } = make('nhay-tu', NhayTuSim, seed);
      for (let i = 1; i < pads.length; i++) expect(NhayTuSim.needed(pads[i].bx - pads[i - 1].bx, pads[i].y - pads[i - 1].y, pads[i - 1].C)).toBeLessThan(RATED * 0.94);
    }
  });
});

describe('Siêu Trộm Lissajous: cân bằng', () => {
  const lock = (part: Part, z: number, r0: number, f = 1000): LissajousSim => {
    const s = make('trom-lissajous', LissajousSim);
    s.locks = [{ part, knob: 'R0', z, r0, f, open: false }];
    s.li = 0;
    return s;
  };
  it('hình cân đối đúng khi trở kháng bằng điện trở mẫu', () => {
    for (const part of ['R', 'C', 'L'] as const) {
      const { shape, error } = lock(part, 60, 60);
      expect(shape.x).toBeCloseTo(shape.y);
      expect(error).toBeCloseTo(0);
    }
    expect(lock('C', 60, 30).shape.y).toBeGreaterThan(lock('C', 60, 30).shape.x);
  });
  it('tăng tần số thì Zc giảm, ZL tăng', () => {
    expect(lock('C', 60, 60, 2000).zNow).toBeCloseTo(30);
    expect(lock('L', 60, 60, 2000).zNow).toBeCloseTo(120);
  });
});

describe('Tháp Cộng Hưởng: đường cong cộng hưởng', () => {
  it('lớn nhất tại tần số riêng, Q càng cao càng nhọn', () => {
    for (const u of BANDS) {
      expect(CongHuongSim.response(u, u, 7)).toBeCloseTo(1);
      expect(CongHuongSim.response(u + 0.06, u, 7)).toBeLessThan(1);
      expect(CongHuongSim.response(u + 0.06, u, 12)).toBeLessThan(CongHuongSim.response(u + 0.06, u, 3));
    }
  });
  it('các dải tần kế nhau không phá nhầm nhau', () => {
    for (let i = 1; i < BANDS.length; i++) expect(CongHuongSim.response(BANDS[i], BANDS[i - 1], 7) ** 2).toBeLessThan(0.25);
  });
});
