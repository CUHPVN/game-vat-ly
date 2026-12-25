import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { DieuDo } from '../../src/games/giu-nhip/campaign';
import { PRICE } from '../../src/games/giu-nhip/prices';
import { GiuNhipSim } from '../../src/games/giu-nhip/sim';
import { humanPlay, SKILLS } from '../human';
import { make } from '../play';

const start = (up: Record<string, number> = {}): DieuDo => { const c = new DieuDo(make('giu-nhip', GiuNhipSim), new SafeStorage(null)); Object.assign(c.save.up, up); return c; };
const FULL = Object.fromEntries(start().upgrades.map((u) => [u.id, u.max]));
const work = (c: DieuDo, i: number, skill = 1): ReturnType<DieuDo['settle']> => { c.play(c.stages[i]); humanPlay(c.sim, 'giu-nhip', SKILLS[skill], 400, i + 1); return c.settle(c.sim.phase !== 'over'); };

describe('Nghề điều độ', () => {
  it('48 ca, tên không trùng, sự cố và biến động đều nằm trong ngày', () => {
    const c = start();
    expect(c.stages).toHaveLength(48);
    expect(new Set(c.stages.map((s) => s.name)).size).toBe(48);
    for (const s of c.stages) { const q = c.config(s); expect(q.load).toHaveLength(24); for (const e of q.events) { expect(e.from).toBeLessThan(e.to); expect(e.to).toBeLessThanOrEqual(24); } for (const f of q.faults) expect(f.h).toBeLessThan(24); }
  });
  it.each([[0, 16], [16, 32], [32, 48]])('đầu tư đủ thì ca %i tới %i đều qua được', (a, b) => {
    for (let i = a; i < b; i++) expect(work(start(FULL), i).stars, `ca ${i + 1}`).toBeGreaterThan(0);
  });
  it('không đầu tư gì thì mùa đông sập lưới', () => {
    expect([25, 28, 30].filter((i) => work(start(), i).stars > 0)).toHaveLength(0);
  });
  it('sổ sách đúng: lãi bằng tiền bán trừ nhiên liệu trừ phạt, khí đắt hơn than, than đắt hơn nước', () => {
    const c = start(); work(c, 0); const s = c.sim;
    expect(s.profit).toBeCloseTo(s.sold - s.spent - s.outs * 1.5, 1);
    const q = c.config(c.stages[0]);
    expect(q.cost[2]).toBeGreaterThan(q.cost[0]);
    expect(q.cost[0]).toBeGreaterThan(q.cost[1]);
  });
  it('kho pin nạp trưa xả tối đúng bằng nhau', () => {
    const c = start({ troi: 1, pin: 1, kho: 3 }); c.play(c.stages[0]); const s = c.sim; const h = s.shift!.hour; let sum = 0;
    for (let t = 0; t < 24 * h; t += 0.05) sum += s.storeAt(t);
    expect(Math.abs(sum * 0.05)).toBeLessThan(2);
    expect(s.storeAt(12 * h)).toBe(105);
    expect(s.storeAt(19 * h)).toBe(-105);
  });
  it('hợp đồng chỉ trả thưởng khi không mất điện', () => {
    const c = start(FULL); const p = work(c, 4);
    expect(c.sim.outs).toBe(0);
    expect(c.sim.result.lines.join(' ')).toMatch(/Thưởng hợp đồng|Bán điện/);
    expect(p.money).toBeGreaterThan(0);
  });
  it('giá chỉ tăng, bỏ ca giữa chừng vẫn được lương', () => {
    const c = start();
    for (const u of c.upgrades) { expect(PRICE[u.id], u.id).toHaveLength(u.max); PRICE[u.id].forEach((v, i) => { if (i) expect(v).toBeGreaterThan(PRICE[u.id][i - 1]); }); }
    c.play(c.stages[0]); humanPlay(c.sim, 'giu-nhip', SKILLS[0], 20, 1);
    expect(c.settle(true).money).toBeGreaterThanOrEqual(400);
  });
  it('rời nghề điều độ thì ván thường y như cũ', () => {
    const c = start(FULL); c.play(c.stages[40]); c.leave();
    const a = c.sim; a.seed = 3; a.start(); const b = make('giu-nhip', GiuNhipSim, 3);
    humanPlay(a, 'giu-nhip', SKILLS[1], 60, 3); humanPlay(b, 'giu-nhip', SKILLS[1], 60, 3);
    expect(a.debug()).toEqual(b.debug());
  });
});
