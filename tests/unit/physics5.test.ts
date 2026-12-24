import { describe, expect, it } from 'vitest';
import type { Sim } from '../../src/core/sim';
import { BiBangSim, BRAKE, HOUSE, START } from '../../src/games/bi-bang/sim';
import { CaBanSim, DEEP, N, WY } from '../../src/games/ca-ban/sim';
import { ChayTauSim } from '../../src/games/chay-tau/sim';
import { DoKimLoaiSim, ITEMS } from '../../src/games/do-kim-loai/sim';
import { DoiNangLuongSim, KINDS } from '../../src/games/doi-nang-luong/sim';
import { GuongMaSim } from '../../src/games/guong-ma/sim';
import { QuyDaoSim } from '../../src/games/quy-dao/sim';
import { GRAV, TauLuonSim } from '../../src/games/tau-luon/sim';
import { IDLE_INPUT, type Input } from '../../src/core/types';
import { DT, make } from '../play';

const input = (p: Partial<Input>): Input => ({ ...IDLE_INPUT, ...p });

const run = (s: Sim, n: number, f: () => Partial<Input> = () => ({})): void => { for (let i = 0; i < n && s.phase === 'playing' && !s.choice; i++) s.update(DT, input(f())); };

describe('bi đá', () => {
  it('trượt được s = v²/2a trên băng thường', () => {
    const s = make('bi-bang', BiBangSim);
    const v = Math.sqrt(2 * BRAKE * (HOUSE.x - START.x));
    expect(s.trial(v, 0, 1).x).toBeCloseTo(HOUSE.x, -1);
  });
  it('tốc độ gấp đôi thì đi xa gấp bốn', () => {
    const s = make('bi-bang', BiBangSim);
    const d = (v: number): number => Math.hypot(s.trial(v, 0, 1).x - START.x, s.trial(v, 0, 1).y - START.y);
    expect(d(400) / d(200)).toBeGreaterThan(3.7);
    expect(d(400) / d(200)).toBeLessThan(4.2);
  });
  it('băng nhám làm bi dừng sớm, băng bóng làm bi đi xa', () => {
    const s = make('bi-bang', BiBangSim);
    const at = (mu: number): number => { s.patches = [{ x: 200, y: 150, w: 200, h: 280, mu }]; return s.trial(380, 0, 1).x; };
    expect(at(2.1)).toBeLessThan(at(1) - 60);
    expect(at(0.45)).toBeGreaterThan(at(1) + 60);
  });
  it('chỉ bên gần tâm nhất ăn điểm', () => {
    const s = make('bi-bang', BiBangSim);
    const put = (who: 0 | 1, dx: number): void => { s.stones.push({ x: HOUSE.x + dx, y: HOUSE.y, vx: 0, vy: 0, who, spin: 1, m: 1, on: true }); };
    put(0, 10); put(0, -30); put(1, 50); put(0, 90);
    expect(s.tally()).toMatchObject({ who: 0, n: 2 });
  });
});

describe('đổi năng lượng', () => {
  it('hiệu suất nào cũng dưới 100% và đường vòng thì hao hơn', () => {
    for (const k of KINDS) { expect(k.eff).toBeLessThan(1); expect(k.eff).toBeGreaterThan(0); }
    const s = make('doi-nang-luong', DoiNangLuongSim);
    const r = s.route('the', 'quang');
    expect(r?.path.map((m) => m.k.id)).toEqual(['tuabin', 'mayphat', 'den']);
    expect(r?.j).toBeCloseTo(100 * 0.9 * 0.9 * 0.8, 5);
  });
  it('khách chỉ xin thứ xưởng làm ra được', () => {
    const s = make('doi-nang-luong', DoiNangLuongSim, 9);
    run(s, 900);
    for (const g of s.guests) if (g) expect(s.sources.some((q) => s.route(q.en, g.want))).toBe(true);
  });
});

describe('đồ thị quãng đường – thời gian', () => {
  it('đi đều là đường thẳng, chờ ở ga là đoạn nằm ngang', () => {
    const s = make('chay-tau', ChayTauSim);
    const q = { id: 99, dir: 1 as const, v: 40, t0: 0, wait: [0, 3, 0, 0, 0], kind: 1, warn: 0 };
    const n = s.nodes(q);
    const y = (t: number): number => ChayTauSim.place(n, t) ?? NaN;
    expect(y(1) - y(0)).toBeCloseTo(40, 5);
    expect(y(2) - y(1)).toBeCloseTo(40, 5);
    expect(y(n[1].at + 1)).toBe(y(n[1].at + 2.5));
  });
  it('chờ đủ lâu ở ga thì hết đâm nhau', () => {
    const s = make('chay-tau', ChayTauSim);
    const a = { id: 1, dir: 1 as const, v: 40, t0: 0, wait: [0, 0, 0, 0, 0], kind: 1, warn: 0 };
    const b = { ...a, id: 2, dir: -1 as const, t0: 1.5 };
    expect(s.crossings([s.nodes(a), s.nodes(b)], 0, [1, 2])).toHaveLength(1);
    const ok = [1, 2, 3].some((k) => [2, 4, 6].some((w) => { const wait = [0, 0, 0, 0, 0]; wait[k] = w; return !s.crossings([s.nodes(a, wait), s.nodes(b)], 0, [1, 2]).length; }));
    expect(ok).toBe(true);
  });
});

describe('phản xạ', () => {
  it('góc phản xạ bằng góc tới, đèn sau lưng thì không có tia', () => {
    const s = make('guong-ma', GuongMaSim);
    for (const [lamp, n] of [[0.3, 0.9], [-1, -0.2], [2.8, 3.1]]) { const r = s.bounce(lamp, n) ?? NaN; expect(r - n).toBeCloseTo(n - lamp, 9); }
    expect(s.bounce(0, Math.PI)).toBeNull();
  });
  it('gương ở đường phân giác thì tia tới đúng đích', () => {
    const s = make('guong-ma', GuongMaSim);
    for (const to of [0.5, 2, -2.4]) { const r = s.bounce(0.2, s.aimFor(0.2, to)) ?? NaN; expect(Math.cos(r - to)).toBeCloseTo(1, 6); }
  });
});

describe('cơ năng', () => {
  it('v² = 2g(E − h) và cơ năng chỉ giảm khi không ăn ắc quy', () => {
    const s = make('tau-luon', TauLuonSim);
    let last = s.energy;
    for (let i = 0; i < 200; i++) {
      s.feats = [];
      s.update(DT, input({ y: 330 }));
      expect(s.energy).toBeLessThanOrEqual(last);
      last = s.energy;
    }
    expect(s.speedAt(100) ** 2).toBeCloseTo(2 * GRAV * (s.energy - 100), 4);
    expect(s.speedAt(50)).toBeGreaterThan(s.speedAt(200));
  });
});

describe('khúc xạ', () => {
  it('điểm gãy thoả sin i = n·sin r', () => {
    const s = make('ca-ban', CaBanSim);
    for (const [x, y] of [[700, 150], [200, 250], [530, 100]]) {
      const p = s.crossing(x, y);
      const i = Math.atan2(Math.abs(x - p), WY - y);
      const r = Math.atan2(Math.abs(p - s.x), DEEP);
      expect(Math.sin(i)).toBeCloseTo(N * Math.sin(r), 3);
    }
  });
  it('hình lệch về phía cá, ngay trên đầu thì không lệch', () => {
    const s = make('ca-ban', CaBanSim);
    expect(s.seen({ x: 760, y: 150 }).x).toBeLessThan(740);
    expect(s.seen({ x: 200, y: 150 }).x).toBeGreaterThan(220);
    expect(s.seen({ x: s.x, y: 150 }).x).toBeCloseTo(s.x, 4);
  });
});

describe('chuyển động tròn', () => {
  it('v = ω·r, vận tốc vuông góc với bán kính, buông ra giữ nguyên tốc độ', () => {
    const s = make('quy-dao', QuyDaoSim);
    run(s, 40);
    expect(s.omega * s.post.r).toBeCloseTo(s.v, 6);
    expect((s.x - s.post.x) * s.vx + (s.y - s.post.y) * s.vy).toBeCloseTo(0, 4);
    const { vx, vy } = s;
    s.update(DT, input({ btnDown: true, btnPressed: true }));
    expect(s.flying).toBe(true);
    expect(Math.hypot(s.vx, s.vy)).toBeCloseTo(Math.hypot(vx, vy), 4);
  });
  it('bóng dưới đất là dao động điều hoà: gia tốc tỉ lệ với li độ', () => {
    const s = make('quy-dao', QuyDaoSim);
    const xs: number[] = [];
    for (let i = 0; i < 80; i++) { s.update(DT, input({})); xs.push(s.x - s.post.x); }
    for (let i = 10; i < 70; i += 7) if (Math.abs(xs[i]) > 15) expect((xs[i + 1] - 2 * xs[i] + xs[i - 1]) / DT ** 2 / xs[i]).toBeCloseTo(-(s.omega ** 2), 0);
  });
});

describe('máy dò kim loại', () => {
  it('sắt làm tần số giảm, vàng bạc nhôm làm tần số tăng, càng xa càng yếu', () => {
    const s = make('do-kim-loai', DoKimLoaiSim);
    for (const kind of ['dinh', 'nap', 'neo'] as const) expect(ITEMS[kind].pull).toBeLessThan(0);
    for (const kind of ['bac', 'nhan', 'dongho', 'vuong', 'lon'] as const) expect(ITEMS[kind].pull).toBeGreaterThan(0);
    const near = s.pullOf({ kind: 'nhan', x: s.x + 10, y: s.y, deep: 1, dug: false });
    const far = s.pullOf({ kind: 'nhan', x: s.x + 90, y: s.y, deep: 1, dug: false });
    expect(near).toBeGreaterThan(far * 5);
  });
  it('ngày nào cũng đủ đồ quý để đạt chỉ tiêu', () => {
    for (let seed = 1; seed < 8; seed++) { const s = make('do-kim-loai', DoKimLoaiSim, seed); expect(s.items.reduce((a, q) => a + ITEMS[q.kind].worth, 0)).toBeGreaterThan(s.quota * 1.8); }
  });
});
