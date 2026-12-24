import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { BiDienSim } from '../../src/games/bi-dien/sim';
import { CauCaSim, K, PX_CM, TIP } from '../../src/games/cau-ca/sim';
import { DienBaoSim, LONG, MORSE, ORDER } from '../../src/games/dien-bao/sim';
import { DongDatSim, SLOW, VP, VS } from '../../src/games/dong-dat/sim';
import { LangSangSim } from '../../src/games/lang-sang/sim';
import { NamGiaySim } from '../../src/games/nam-giay/sim';
import { GAMES } from '../../src/games/registry';
import { G, ThaKeoSim } from '../../src/games/tha-keo/sim';
import { near, TrungHoaSim } from '../../src/games/trung-hoa/sim';
import type { Sim } from '../../src/core/sim';
import type { GameMeta } from '../../src/core/types';

const DT = 1 / 60;
const make = <S extends Sim>(slug: string, C: new (m: GameMeta, s: SafeStorage, seed: number) => S, seed = 5): S => {
  const s = new C(GAMES[slug], new SafeStorage(), seed);
  s.start();
  return s;
};
const run = (s: Sim, secs: number, input: Partial<Input> = {}): void => { for (let i = 0; i < secs * 60 && s.phase === 'playing' && !s.choice; i++) s.update(DT, { ...IDLE_INPUT, ...input }); };

describe('Cần Câu Lò Xo', () => {
  it('lực căng tỉ lệ với độ giãn, và độ giãn đúng bằng phần dây bị kéo dài thêm', () => {
    const s = make('cau-ca', CauCaSim);
    s.phase2 = 'keo';
    s.hooked = { k: 1, x: 480, y: 300, dir: 1, ph: 0 };
    s.x = 480; s.y = 300; s.L = 390; s.vx = s.vy = 0; s.mood = 99; s.rage = false;
    run(s, 0.4);
    const d = Math.hypot(s.x - TIP.x, s.y - TIP.y) - s.L;
    expect(s.F).toBeGreaterThan(2);
    // Sai lệch nhỏ vì F tính trước bước cập nhật vị trí cuối cùng
    expect(Math.abs(s.F - Math.max(0, d) * K)).toBeLessThan(1.5);
    expect(s.stretch * PX_CM * K).toBeCloseTo(s.F, 6);
  });
  it('giữ tay lúc cá to đang vùng thì đứt dây, mất một mạng', () => {
    const s = make('cau-ca', CauCaSim);
    s.phase2 = 'keo';
    s.hooked = { k: 4, x: 480, y: 400, dir: 1, ph: 0 };
    s.x = 480; s.y = 400; s.L = 490; s.mood = 99; s.rage = true;
    run(s, 3, { btnDown: true });
    expect(s.lines).toBe(2);
  });
});

describe('Trung Hoà', () => {
  it('chuỗi gợi ý luôn có tổng bằng 0, các ô liền nhau và không lặp lại', () => {
    for (let seed = 1; seed < 20; seed++) {
      const s = make('trung-hoa', TrungHoaSim, seed);
      const p = s.find(5);
      expect(p.length).toBeGreaterThan(1);
      expect(p.reduce((a, i) => a + s.tiles[i].q, 0)).toBe(0);
      expect(new Set(p).size).toBe(p.length);
      for (let i = 1; i < p.length; i++) expect(near(p[i], p[i - 1])).toBe(true);
    }
  });
  it('thả tay khi tổng khác 0 thì không mất lượt và không dọn ô nào', () => {
    const s = make('trung-hoa', TrungHoaSim);
    s.tiles[0].q = 1; s.tiles[1].q = 1;
    s.path = [0, 1];
    const { moves, done } = s;
    run(s, 0.1);
    expect([s.moves, s.done, s.path.length]).toEqual([moves, done, 0]);
  });
});

describe('Điện Báo Viên', () => {
  it('mã Morse không trùng nhau và đúng bảng quốc tế ở vài chữ quen', () => {
    expect(new Set(Object.values(MORSE)).size).toBe(ORDER.length);
    expect([MORSE.S, MORSE.O, MORSE.R, MORSE.L, MORSE.C]).toEqual(['...', '---', '.-.', '.-..', '-.-.']);
  });
  it('giữ ngắn ra tích, giữ dài ra tè, đủ mã thì tàu quay đầu', () => {
    const s = make('dien-bao', DienBaoSim);
    s.ships = [{ word: 'A', at: 0, x: 700, lane: 0, v: 5, col: 0, away: 0 }, { word: 'W', at: 0, x: 800, lane: 1, v: 5, col: 0, away: 0 }];
    s.left = 0;
    run(s, 0.08, { btnDown: true });
    run(s, 0.05);
    expect(s.code).toBe('.');
    run(s, LONG + 0.08, { btnDown: true });
    run(s, 0.05);
    // A là mở đầu của W nên phải chờ một nhịp nghỉ mới chốt
    expect(s.code).toBe('.-');
    run(s, 0.6);
    expect(s.sent).toBe(1);
    expect(s.ships.find((q) => q.word === 'A')?.away).toBeGreaterThan(0);
  });
});

describe('Làng Sáng Đèn', () => {
  it('đêm thì pin mặt trời bằng 0, giữa trưa thì mạnh nhất', () => {
    const s = make('lang-sang', LangSangSim);
    s.has.nang = 2;
    s.clock = 10;
    const noon = s.raw('nang');
    s.clock = 30;
    expect(noon).toBeCloseTo(34, 5);
    expect(s.raw('nang')).toBe(0);
  });
  it('điện tới bình bằng điện phát ra trừ hao phí, tăng áp thì hao ít đi', () => {
    const s = make('lang-sang', LangSangSim);
    s.has.nuoc = 10; s.has.binh = 6;
    run(s, 2);
    expect(s.e + s.waste).toBeCloseTo(s.made, 4);
    const before = s.net;
    s.has.tram = 3;
    expect(s.net).toBeGreaterThan(before * 1.4);
  });
  it('bình đầy thì điện dư bị bỏ', () => {
    const s = make('lang-sang', LangSangSim);
    s.has.nuoc = 30;
    run(s, 20);
    expect(s.e).toBe(s.cap);
  });
});

describe('Thả Kẹo', () => {
  it('chu kì dao động đúng 2π√(l/g)', () => {
    const s = make('tha-keo', ThaKeoSim);
    const p = s.pends[0];
    const T = 2 * Math.PI * Math.sqrt(p.L / G);
    expect(s.angle(p, 1 + T)).toBeCloseTo(s.angle(p, 1), 8);
    expect(s.angle(p, 1 + T / 2)).toBeCloseTo(-s.angle(p, 1), 8);
  });
  it('vận tốc bằng 0 ở biên nên cắt lúc đó kẹo rơi thẳng', () => {
    const s = make('tha-keo', ThaKeoSim);
    const p = { ...s.pends[0], ph: 0 };
    const b = s.bob(p, 0);
    expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(0, 8);
    expect(s.drop(p, 0, []).x).toBeCloseTo(b.x, 6);
  });
  it('màn nào cũng có lúc cắt trúng miệng mà không vướng thanh gỗ', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = make('tha-keo', ThaKeoSim, seed);
      s.fed = 14;
      (s as unknown as { build(): void }).build();
      let ok = false;
      for (let t = 0; t < 20 && !ok; t += 1 / 60) for (const p of s.pends) { const q = s.drop(p, t); if (!q.hit && Math.abs(q.x - s.mouthAt(t + q.t)) < s.mouth.half) ok = true; }
      expect(ok).toBe(true);
    }
  });
});

describe('Trạm Báo Động Đất', () => {
  it('khoảng trễ S sau P cho ra đúng khoảng cách tới tâm chấn', () => {
    const s = make('dong-dat', DongDatSim);
    s.q = 60;
    for (const q of s.stations) {
      expect(s.radius(q)).toBeCloseTo(s.dist(q), 6);
      const km = s.dist(q);
      expect(s.lag(q) * SLOW).toBeCloseTo(km / 3.5 - km / 6, 6);
    }
    expect([VP / SLOW, VS / SLOW]).toEqual([6, 3.5]);
  });
  it('khi vòng thứ ba chốt xong vẫn còn thành phố chưa rung', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = make('dong-dat', DongDatSim, seed);
      const third = s.stations.map((q) => s.dist(q)).sort((a, b) => a - b)[2];
      expect(s.cities.filter((c) => s.dist(c) > third).length).toBeGreaterThan(0);
    }
  });
});

describe('Pinball Tích Điện', () => {
  it('lực đúng bằng độ dốc của điện thế, đổi dấu bi thì thế năng đổi dấu', () => {
    const s = make('bi-dien', BiDienSim);
    s.bumps = [{ x: 480, y: 250, r: 24, q: 1, pop: 0 }];
    s.ball = { x: 540, y: 250, vx: 0, vy: 0 };
    const w = s.W;
    expect(w).toBeGreaterThan(0);
    s.sign = -1;
    expect(s.W).toBeCloseTo(-w, 9);
    const V = (x: number): number => s.volt(x, 250);
    const slope = -(V(541) - V(539)) / 2;
    expect(slope).toBeCloseTo(5200 / 60 ** 2, 3);
  });
  it('trụ cùng dấu đẩy bi ra xa, trụ trái dấu kéo bi lại gần', () => {
    const go = (sign: number): number => {
      const s = make('bi-dien', BiDienSim);
      s.bumps = [{ x: 480, y: 250, r: 24, q: 1, pop: 0 }];
      s.lamps = [{ x: 280, y: 120, on: false, pop: 0 }];
      s.ready = 0; s.sign = sign;
      s.ball = { x: 560, y: 250, vx: 0, vy: 0 };
      run(s, 0.25);
      return s.ball.x;
    };
    expect(go(1)).toBeGreaterThan(563);
    expect(go(-1)).toBeLessThan(557);
  });
});

describe('Thí Nghiệm 5 Giây', () => {
  it('biên độ cao nhất đúng chỗ cộng hưởng và giảm dần về hai phía', () => {
    const s = make('nam-giay', NamGiaySim);
    s.goal = 500;
    expect(s.peak(500)).toBe(1);
    expect(s.peak(560)).toBeCloseTo(s.peak(440), 9);
    expect(s.peak(600)).toBeLessThan(s.peak(560));
  });
  it('mười thí nghiệm đầu là mười trò khác nhau', () => {
    const s = make('nam-giay', NamGiaySim);
    const seen = new Set<string>();
    const back = s as unknown as { next(): void };
    for (let i = 0; i < 10; i++) { seen.add(s.mini); back.next(); }
    expect(seen.size).toBe(10);
  });
});
