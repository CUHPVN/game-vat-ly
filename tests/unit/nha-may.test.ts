import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { IDLE_INPUT } from '../../src/core/types';
import { NhaMay } from '../../src/games/day-chuyen/campaign';
import { COST, GOALS } from '../../src/games/day-chuyen/prices';
import { DayChuyenSim } from '../../src/games/day-chuyen/sim';
import { career } from '../career';
import { humanPlay, SKILLS } from '../human';
import { make } from '../play';

const start = (): NhaMay => new NhaMay(make('day-chuyen', DayChuyenSim), new SafeStorage(null));

describe('Nhà máy dây chuyền', () => {
  it('món nào cũng đủ giá cho từng cấp, giá chỉ tăng, mốc lò chỉ tăng', () => {
    const c = start();
    for (const u of c.upgrades) {
      const p = COST[u.id];
      expect(p, u.id).toHaveLength(u.max);
      p.forEach((v, i) => { if (i) expect(v, `${u.id} cấp ${i + 1}`).toBeGreaterThan(p[i - 1]); });
    }
    expect(GOALS).toHaveLength(c.stages.length);
    GOALS.forEach((g, i) => { if (i) expect(g).toBeGreaterThan(GOALS[i - 1] * 3); });
  });
  it('tay chơi mới mua được món đầu trong ba ca đầu, 15 phút đầu không lúc nào khô quá 3 phút', () => {
    const c = start();
    const r = career(c, SKILLS[0], 0.25);
    expect(Object.values(c.save.up).reduce((a, b) => a + b, 0)).toBeGreaterThan(6);
    expect(r.dry).toBeLessThan(180);
    expect(r.first.l1).toBeLessThan(8);
  });
  it('mua đồ mạnh lên thật: cùng một lò, đủ đồ kiếm gấp nhiều lần', () => {
    const run = (up: Record<string, number>): number => { const c = start(); Object.assign(c.save.up, up); c.play(c.stages[0]); humanPlay(c.sim, 'day-chuyen', SKILLS[1], 60, 3); return c.sim.energy; };
    const base = run({});
    expect(run({ giau: 4 })).toBeGreaterThan(base * 1.5);
    expect(run({ day: 5, nap: 5, cham: 4, ba: 3 })).toBeGreaterThan(base * 3);
  });
  it('ca nào cũng có hồi kết, bỏ mặc cũng không mất gì, nghỉ lâu chỉ được thêm và có trần', () => {
    const c = start();
    c.play(c.stages[0]);
    for (let i = 0; i < 60 * 40 && c.sim.phase === 'playing'; i++) c.sim.update(1 / 60, IDLE_INPUT);
    expect(c.sim.phase).toBe('over');
    expect(c.settle().money).toBeGreaterThanOrEqual(0);
    expect(c.away(9e6)).toBe(0);
    c.save.up.dem = 2;
    c.save.best.l1 = 1000;
    expect(c.away(3600)).toBeGreaterThan(0);
    expect(c.away(9e6)).toBe(c.away(8 * 3600));
  });
  it('rời nhà máy thì ván thường y như cũ', () => {
    const a = make('day-chuyen', DayChuyenSim);
    const c = new NhaMay(a, new SafeStorage(null));
    c.play(c.stages[4]);
    c.leave();
    a.seed = 7; a.start();
    const b = make('day-chuyen', DayChuyenSim); b.seed = 7; b.start();
    expect(a.plant).toBeNull();
    expect(a.debug()).toEqual(b.debug());
    expect(a.best).toBe(0);
  });
});
