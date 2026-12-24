import { describe, expect, it } from 'vitest';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { BongBanSim, PL as BL, PR as BR2 } from '../../src/games/bong-ban-lc/sim';
import { DanBauSim, LEN, X0 } from '../../src/games/dan-bau/sim';
import { DoSongSim } from '../../src/games/do-song/sim';
import { DongCoSim } from '../../src/games/dong-co/sim';
import { DuaPinSim, E0 } from '../../src/games/dua-pin/sim';
import { GonSim, type Shot } from '../../src/games/gon-culong/sim';
import { LatSongSim } from '../../src/games/lat-song/sim';
import { LocBuiSim } from '../../src/games/loc-bui/sim';
import { PhanhTuSim } from '../../src/games/phanh-tu/sim';
import { SanSamSim, V } from '../../src/games/san-sam/sim';
import { ThaTuSim, cap } from '../../src/games/tha-tu/sim';
import { ThapBanhSim } from '../../src/games/thap-banh/sim';
import { TramBienApSim } from '../../src/games/tram-bien-ap/sim';
import { VitSim } from '../../src/games/vit-qua-dam/sim';
import { OM0, XeTrungSim } from '../../src/games/xe-trung/sim';
import { solve } from '../../src/games/xep-mach/circuit';
import { DT, make } from '../play';

const press = (p: Partial<Input> = {}): Input => ({ ...IDLE_INPUT, ...p });

describe('Xếp Mạch: giải mạch', () => {
  // Bàn 6 ô vuông mỗi cạnh, hàng 0 kín thì nối hai thanh cái
  const board = (rows: number[]): boolean[] => Array.from({ length: 36 }, (_, i) => rows.includes(Math.floor(i / 6)));
  it('hở thì không có dòng, kín một hàng thì có', () => {
    const open = board([0]);
    open[3] = false;
    expect(solve(open, 6, [0], [0])).toBeNull();
    expect(solve(board([0]), 6, [0], [0])?.current.filter((c) => c > 0).length).toBe(6);
  });
  it('hai hàng song song thì mỗi hàng vẫn có dòng như nhau', () => {
    const f = solve(board([0, 3]), 6, [0, 3], [0, 3]);
    expect(f?.current[0]).toBeCloseTo(f?.current[18] ?? -1, 5);
  });
});

describe('Tháp Bánh: dao động điều hoà', () => {
  it('nhanh nhất ở giữa, dừng ở biên, biên độ không đổi chu kì', () => {
    const s = make('thap-banh', ThapBanhSim);
    s.ph = 0;
    s.damp = 0;
    s.tau = 0;
    expect(s.pos).toBeCloseTo(480 + s.A, 5);
    expect(s.vel).toBeCloseTo(0, 5);
    s.tau = s.T / 4;
    expect(s.pos).toBeCloseTo(480, 5);
    expect(Math.abs(s.vel)).toBeCloseTo(s.A * s.om, 5);
    s.A *= 2;
    s.tau = s.T;
    expect(s.pos).toBeCloseTo(480 + s.A, 5);
  });
});

describe('Xe Trứng: giảm chấn và cộng hưởng', () => {
  const swing = (zeta: number, ratio: number): number => {
    const s = make('xe-trung', XeTrungSim);
    const len = (s.speed * 2 * Math.PI) / (OM0 * ratio);
    s.parts = [{ x0: -400, x1: 1e6, kind: 'gonthua', amp: 5, len }];
    s.marketX = 1e9;
    s.eggs.forEach((e) => { e.hp = 1e9; });
    const x = 180 + 600 * ((zeta - 0.06) / 1.9) ** (1 / 1.6);
    let top = 0;
    for (let i = 0; i < 420; i++) {
      s.eggs.forEach((e) => { e.h = Math.min(e.h, 30); });
      s.update(DT, press({ x, y: 300, usingPointer: true }));
      if (i > 240) top = Math.max(top, Math.abs(s.y));
    }
    return top;
  };
  it('đường gợn trùng tần số riêng: mềm thì rung to, cứng thì đỡ', () => {
    expect(swing(0.12, 1)).toBeGreaterThan(swing(1.2, 1) * 2);
  });
  it('gợn dày hơn tần số riêng nhiều lần: mềm lại êm hơn cứng', () => {
    expect(swing(0.12, 4)).toBeLessThan(swing(1.6, 4) * 0.6);
  });
});

describe('Vịt Qua Đầm: giao thoa', () => {
  it('trên đường cách đều hai nguồn: cùng pha thì mạnh nhất, ngược pha thì lặng', () => {
    const s = make('vit-qua-dam', VitSim);
    s.phi = 0;
    expect(s.amp(500, 295)).toBeCloseTo(1, 5);
    s.phi = Math.PI;
    expect(s.amp(500, 295)).toBeCloseTo(0, 5);
  });
  it('giữ con trỏ một lúc thì dải lặng nằm đúng chỗ con trỏ', () => {
    const s = make('vit-qua-dam', VitSim);
    for (let i = 0; i < 60; i++) s.update(DT, press({ x: 640, y: 410, usingPointer: true }));
    expect(s.amp(640, 410)).toBeLessThan(0.05);
  });
});

describe('Đàn Bầu: sóng dừng', () => {
  it('n bụng thì có n + 1 nút kể cả hai đầu', () => {
    const s = make('dan-bau', DanBauSim);
    for (let n = 1; n <= 7; n++) {
      for (let k = 0; k <= n; k++) expect(s.wave(X0 + (LEN * k) / n, n)).toBeCloseTo(0, 5);
      expect(s.wave(X0 + LEN / (2 * n), n)).toBeCloseTo(1, 5);
      // Chỗ chạm để tạo bồi âm phải là một nút
      if (n > 1) expect(s.wave(s.touch(n), n)).toBeCloseTo(0, 5);
    }
  });
});

describe('Săn Sấm: tốc độ âm', () => {
  it('sấm tới sau đúng quãng đường chia 340 m/s', () => {
    const s = make('san-sam', SanSamSim);
    let flash = -1;
    let boom = -1;
    for (let i = 0; i < 1200 && boom < 0; i++) {
      s.update(DT, press());
      const q = s.storms[0];
      if (q?.state === 'im' && flash < 0) flash = s.t;
      if (q?.state === 'ngam') boom = s.t;
    }
    expect((boom - flash) * V).toBeCloseTo(s.storms[0].r * V, -1.3);
  });
});

describe('Gôn Cu-lông: định luật Coulomb', () => {
  const push = (r: number, sign: number): number => {
    const s = make('gon-culong', GonSim);
    s.walls = [];
    s.posts = [{ x: 480, y: 290, q: 1 }];
    s.cup = { x: 60, y: 500 };
    const b: Shot = { x: 480 + r, y: 290, vx: 0, vy: 0, sign };
    s.move(b, 0.001);
    return b.vx;
  };
  it('cùng dấu đẩy, trái dấu hút', () => {
    expect(push(100, 1)).toBeGreaterThan(0);
    expect(push(100, -1)).toBeLessThan(0);
  });
  it('gần lại một nửa thì lực mạnh gấp khoảng bốn', () => {
    // Trừ phần ma sát cỏ cố định 150 px/s²
    const a = push(60, 1) + 0.15;
    const b = push(120, 1) + 0.15;
    expect(a / b).toBeGreaterThan(3.6);
    expect(a / b).toBeLessThan(4.4);
  });
});

describe('Lọc Bụi: hạt trong điện trường đều', () => {
  it('hạt dương và hạt âm lệch ngược nhau, hạt nặng lệch ít hơn', () => {
    const s = make('loc-bui', LocBuiSim);
    const d = (q: 1 | -1, m: number) => ({ x: 480, y: 90, q, m, vy: 70, ph: 0, gold: false, done: 0, vx: 0 });
    s.dust = [d(1, 1), d(-1, 1), d(1, 1.7)];
    for (let i = 0; i < 40; i++) s.update(DT, press({ x: 600, y: 300, usingPointer: true }));
    const [p, n, big] = s.dust.map((k) => k.x - 480);
    expect(p).toBeGreaterThan(20);
    expect(n).toBeCloseTo(-p, 3);
    expect(big).toBeLessThan(p * 0.75);
  });
});

describe('Thả Tụ: ghép tụ', () => {
  const drop = (ks: number[]): ThaTuSim => {
    const s = make('tha-tu', ThaTuSim);
    s.balls = ks.map((k, i) => ({ id: 900 + i, k, x: 440 + i * 6, y: 480 - i * 40, px: 440 + i * 6, py: 480 - i * 40, r: s.radius(k), rot: 0, age: 2, over: 0 }));
    for (let i = 0; i < 150; i++) s.update(DT, press());
    return s;
  };
  it('song song: hai tụ bằng nhau cộng lại, tổng điện dung giữ nguyên', () => {
    const s = drop([3, 3]);
    expect(s.balls.map((b) => cap(b.k))).toEqual([cap(3) * 2]);
  });
  it('nối tiếp với tụ bằng nó: còn một nửa', () => {
    expect(drop([4, -1]).balls.map((b) => cap(b.k))).toEqual([cap(4) / 2]);
  });
  it('khác điện dung thì không ghép', () => {
    expect(drop([4, 2]).balls.length).toBe(2);
  });
});

describe('Đua Xe Pin: điện trở trong', () => {
  const run = (heat: number): DuaPinSim => {
    const s = make('dua-pin', DuaPinSim);
    s.count = 0;
    s.heat = heat;
    s.update(DT, press({ btnDown: true }));
    return s;
  };
  it('U = ℰ − I·r, nhả ga thì U = ℰ', () => {
    const s = run(0);
    expect(s.I).toBeGreaterThan(1);
    expect(s.U).toBeCloseTo(E0 - s.I * s.r0, 1);
    s.update(DT, press());
    expect(s.U).toBe(E0);
  });
  it('pin nóng thì dòng yếu đi và điện áp tụt nhiều hơn', () => {
    expect(run(0.8).I).toBeLessThan(run(0).I);
    expect(run(0.8).U).toBeLessThan(run(0).U);
  });
});

describe('Thuyền Máy Tay: khung dây trong từ trường', () => {
  it('khung đứng thì mômen bằng 0, khung nằm thì lớn nhất, đảo dòng là đảo chiều', () => {
    const s = make('dong-co', DongCoSim);
    s.th = 0;
    expect(s.torque).toBeCloseTo(0, 5);
    s.th = Math.PI / 2;
    const t = s.torque;
    expect(t).toBeCloseTo(s.B, 5);
    s.dir *= -1;
    expect(s.torque).toBeCloseTo(-t, 5);
  });
  it('không đảo dòng thì khung chỉ lắc quanh vị trí cân bằng, không quay tròn', () => {
    const s = make('dong-co', DongCoSim);
    s.count = 0;
    for (let i = 0; i < 600 && s.after <= 0; i++) s.update(DT, press());
    expect(Math.abs(s.th)).toBeLessThan(2 * Math.PI);
  });
});

describe('Giếng Phanh Từ: dòng điện xoáy', () => {
  const fall = (mat: 'da' | 'dong' | 'nhom', brake: boolean): number => {
    const s = make('phanh-tu', PhanhTuSim);
    s.segs = [{ y0: 0, y1: 1e6, mat }];
    s.rocks = [];
    s.gems = [];
    s.floor = 1e6;
    for (let i = 0; i < 240; i++) { s.juice = 100; s.update(DT, press({ btnDown: brake })); }
    return s.v;
  };
  it('phanh trong ống đồng thì rơi đều chậm, nhưng không đứng lại', () => {
    const v = fall('dong', true);
    expect(v).toBeGreaterThan(60);
    expect(v).toBeLessThan(140);
    expect(fall('nhom', true)).toBeGreaterThan(v);
  });
  it('vách đá không dẫn điện nên phanh vô ích', () => {
    expect(fall('da', true)).toBeCloseTo(fall('da', false), 5);
  });
});

describe('Trạm Biến Áp: tỉ số vòng dây', () => {
  it('U₂ = U₁·N₂/N₁, đường xa hao nhiều nếu không tăng áp', () => {
    const s = make('tram-bien-ap', TramBienApSim);
    s.U1 = 110;
    s.n2 = 200;
    expect(s.U2).toBeCloseTo(220, 5);
    const far = { slot: 0, kind: 'xa' as const, need: 220, far: true, wait: 9, max: 9, fill: 0, hot: 0, gone: 0, ok: false };
    expect(s.arrive(far)).toBeLessThan(140);
    s.high = true;
    expect(s.arrive(far)).toBeCloseTo(220, 5);
  });
});

describe('Dò Sóng: mạch chọn đài', () => {
  it('mạnh nhất khi trùng tần số, mạch nhọn loại đài bên cạnh tốt hơn', () => {
    const s = make('do-song', DoSongSim);
    s.f = 98;
    expect(s.resp(98)).toBe(1);
    s.width = 1.7;
    const wide = s.resp(99);
    s.width = 0.42;
    expect(s.resp(99)).toBeLessThan(wide * 0.4);
  });
});

describe('Lật Sóng: chỉnh lưu', () => {
  const at = (sign: 1 | -1, hold: boolean, diodes: number, part: 'lat' | 'tu' = 'lat'): number => {
    const s = make('lat-song', LatSongSim);
    s.halves = [{ x0: -1000, w: 2000, sign, h: 1, shape: 'vuong', good: 0, n: 0, judged: false, star: false, taken: false }];
    s.diodes = diodes;
    s.part = part;
    s.update(DT, press({ btnDown: hold }));
    return s.out;
  };
  it('giữ nút thì đổi dấu, điốt chặn bớt dòng ngược', () => {
    expect(at(-1, false, 0)).toBeCloseTo(-1, 5);
    expect(at(-1, true, 0)).toBeCloseTo(1, 5);
    expect(at(-1, false, 3)).toBeGreaterThan(-0.4);
  });
  it('đủ cầu bốn điốt thì nửa nào cũng ra dương', () => {
    expect(at(-1, false, 4, 'tu')).toBeCloseTo(1, 5);
    expect(at(1, false, 4, 'tu')).toBeCloseTo(1, 5);
  });
});

describe('Bóng Bàn LC: năng lượng', () => {
  it('ở bản tụ thì toàn là năng lượng điện, ở cuộn dây thì toàn là năng lượng từ', () => {
    const s = make('bong-ban-lc', BongBanSim);
    const b = s.balls[0];
    expect(s.share({ ...b, x: BL })).toBe(1);
    expect(s.share({ ...b, x: BR2 })).toBe(0);
    expect(s.share({ ...b, x: (BL + BR2) / 2 })).toBeCloseTo(0.5, 5);
  });
  it('R lớn hơn thì tắt nhanh hơn', () => {
    const left = (leak: number): number => {
      const s = make('bong-ban-lc', BongBanSim);
      s.leak = leak;
      s.mobs.forEach((m) => { m.x = 480; m.y = 100; });
      for (let i = 0; i < 90; i++) s.update(DT, press({ x: 480, y: 290, usingPointer: true }));
      return s.E;
    };
    expect(left(2)).toBeLessThan(left(1));
    expect(left(1)).toBeLessThan(70);
  });
});
