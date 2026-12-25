import { describe, expect, it } from 'vitest';
import { IDLE_INPUT } from '../../src/core/types';
import { ChayTauSim, G, HALF, LEN, PITCH, RAIL, TOL, type Train } from '../../src/games/chay-tau/sim';
import { BOTS } from '../bots.js';
import { DT, make, run } from '../play';

type Car = { x: number; y: number; a: number };
const W = 14; const H = PITCH - 0.8;
/** Hai toa hình chữ nhật có đè lên nhau không (tách được bằng một trục nào đó thì không đè). */
const hit = (p: Car, q: Car): boolean => {
  const corners = (c: Car): number[][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [c.x + (u * W / 2) * Math.cos(c.a) - (v * H / 2) * Math.sin(c.a), c.y + (u * W / 2) * Math.sin(c.a) + (v * H / 2) * Math.cos(c.a)]);
  return [p.a, p.a + Math.PI / 2, q.a, q.a + Math.PI / 2].every((a) => {
    const on = (c: Car): number[] => corners(c).map(([x, y]) => x * Math.cos(a) + y * Math.sin(a));
    const m = on(p); const n = on(q);
    return Math.max(...m) > Math.min(...n) + 0.3 && Math.max(...n) > Math.min(...m) + 0.3;
  });
};
const train = (id: number, dir: 1 | -1, t0: number, wait = [0, 0, 0, 0, 0], v = 47): Train => ({ id, dir, v, t0, wait, kind: 1, warn: 0 });

/** Để bot chơi, soát từng khung hình. */
function watch(seed: number, secs: number): { over: string[]; off: number; full: number; passes: number; crashes: number } {
  const s = make('chay-tau', ChayTauSim, seed);
  const bot = BOTS['chay-tau'];
  const mem = {};
  const out = { over: [] as string[], off: 0, full: 0, passes: 0, crashes: 0 };
  let beside = new Set<string>();
  let hearts = s.hearts;
  run(s, () => {
    // Vụ đâm thật thì mấy khung hình ngay trước đó hai mũi tàu đã chạm nhau, không tính là tránh hụt
    if (s.hearts < hearts) { out.crashes += 1; out.over = out.over.filter((o) => s.t - Number(/giây ([\d.]+)/.exec(o)?.[1]) > 0.1); }
    hearts = s.hearts;
    const live = s.live().map((p) => ({ ...p, cars: s.cars(p.q, p.y) }));
    const now = new Set<string>();
    for (const p of live) for (const c of p.cars) if (![-1, 0, 1].some((l) => Math.abs(s.laneX(s.near(c.y), l, c.y) - c.x) < 0.01)) out.off += 1;
    for (const st of s.stations) if (st.lane.size > 3) out.full += 1;
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i]; const b = live[j];
      if (Math.abs(a.y - b.y) < LEN / 2) now.add(`${a.q.id}-${b.q.id}`);
      if (a.cars.some((p) => b.cars.some((q) => hit(p, q)))) out.over.push(`ván ${seed}, giây ${s.t.toFixed(2)}: ${a.q.id} (${a.y.toFixed(0)}) và ${b.q.id} (${b.y.toFixed(0)}), ga ${s.stations.map((q) => q.y.toFixed(0) + ':' + [...q.lane].join('/')).join(' ')}`);
    }
    for (const k of now) if (!beside.has(k)) out.passes += 1;
    beside = now;
    return bot.think(s, s.t, mem);
  }, () => bot.choose(s), secs);
  return out;
}

describe('Chạy Tàu Đường Đơn: tàu nằm trên ray và thật sự tránh nhau', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) it(`ván ${seed}: không toa nào đè nhau, không toa nào rời ray`, () => {
    const r = watch(seed, 240);
    expect(r.passes).toBeGreaterThan(15);
    expect(r.over.slice(0, 5)).toEqual([]);
    expect(r.off).toBe(0);
  });

  it('hai tàu gặp nhau ở ga thì đi hai đường khác nhau, qua ga lại về đường chính', () => {
    const s = make('chay-tau', ChayTauSim);
    const y = s.stations[2].y - G.y0;
    // Tàu 1 tới ga giữa trước rồi chờ, tàu 2 chạy ngược chiều qua
    s.trains = [train(901, 1, 0.5, [0, 0, 4, 0, 0]), train(902, -1, 2.5)];
    const seen = new Set<string>();
    while (s.t < 0.5 + y / 47 + 5) {
      s.trains = s.trains.filter((q) => q.id > 900);
      s.update(DT, IDLE_INPUT);
      const [a, b] = [901, 902].map((id) => s.live().find((p) => p.q.id === id));
      if (!a || !b) continue;
      if (Math.abs(a.y - b.y) < LEN) seen.add(`${s.stations[2].lane.get(901)}/${s.stations[2].lane.get(902)}`);
      if (Math.abs(a.y - s.stations[1].y) > 50 && Math.abs(a.y - s.stations[2].y) > 50) expect(s.railX(901, a.y)).toBeCloseTo(RAIL, 3);
    }
    expect(s.hearts).toBe(4);
    expect([...seen]).toEqual(['1/0']);
  });

  it('cắt nhau sát giữa ga thì được, lệch quá thì đâm', () => {
    const s = make('chay-tau', ChayTauSim);
    const y = s.stations[2].y;
    expect(s.bump(y + TOL - 0.5, y + TOL - 0.5)).toBe(false);
    expect(s.bump(y + TOL + 1, y + TOL + 1)).toBe(true);
    expect(s.bump(y + HALF + 20, y + HALF + 20 + LEN + 1)).toBe(false);
  });

  it('bám đuôi sát hơn một thân tàu ở giữa đường thì tính là tông đuôi', () => {
    const s = make('chay-tau', ChayTauSim);
    expect(s.crossings([s.nodes(train(1, 1, 0)), s.nodes(train(2, 1, (LEN - 6) / 47))], 0, [1, 2])).toHaveLength(1);
    expect(s.crossings([s.nodes(train(1, 1, 0)), s.nodes(train(2, 1, (LEN + 6) / 47))], 0, [1, 2])).toHaveLength(0);
  });

  it('ga chỉ có ba đường: dồn tàu thứ tư vào thì bị báo trước rồi đâm', () => {
    const jam = (n: number): ChayTauSim => {
      const s = make('chay-tau', ChayTauSim);
      s.trains = Array.from({ length: n }, (_, i) => train(901 + i, 1, 0.5 + i * 1.2, [0, 0, 12, 0, 0]));
      if (n > 3) expect(s.crowded().length).toBeGreaterThan(0); else expect(s.crowded()).toEqual([]);
      while (s.t < 10) { s.trains = s.trains.filter((q) => q.id > 900); s.update(DT, IDLE_INPUT); }
      return s;
    };
    expect(jam(3).hearts).toBe(4);
    expect(jam(4).hearts).toBe(3);
  });

  it('dấu ✕ báo trước mọi vụ đâm', () => {
    for (const seed of [1, 2, 3, 4]) {
      const s = make('chay-tau', ChayTauSim, seed);
      while (s.phase === 'playing' && s.t < 120) {
        if (s.choice) { s.choose(1); continue; }
        const warned = s.clash.some((c) => c.t < s.t + 1.5);
        const hearts = s.hearts;
        s.update(DT, IDLE_INPUT);
        if (s.hearts < hearts) expect(warned).toBe(true);
      }
    }
  });
});
