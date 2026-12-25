import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { SoTayThuKho } from '../../src/games/san-dien/campaign';
import { PUZZLES } from '../../src/games/san-dien/puzzles';
import { FLIP, join, SanDienSim } from '../../src/games/san-dien/sim';
import { make, run } from '../play';

const start = (): SoTayThuKho => new SoTayThuKho(make('san-dien', SanDienSim), new SafeStorage(null));
const solveByHand = (c: SoTayThuKho, i: number): void => {
  c.play(c.stages[i]); const s = c.sim; let down = false;
  run(s, () => {
    if (s.spark || s.win > 0) return {};
    const m = PUZZLES[i].puzzle.path[s.used];
    if (!m) return {};
    down = !down;
    if (m.flip !== s.flip) return { ...FLIP, btnDown: down };
    return { x: s.caps[s.sel < 0 ? m.a : m.b].x, y: 300, btnDown: down };
  }, () => 0, 40);
};

describe('Sổ tay thủ kho', () => {
  it('bốn mươi bộ tụ, tên không trùng, vừa màn hình', () => {
    expect(PUZZLES).toHaveLength(40);
    expect(new Set(PUZZLES.map((p) => p.name)).size).toBe(40);
    const c = start();
    c.stages.forEach((st) => { c.play(st); for (const k of c.sim.caps) { expect(k.x - k.w / 2, st.name).toBeGreaterThan(30); expect(k.x + k.w / 2, st.name).toBeLessThan(900); } });
  });
  it.each(PUZZLES.map((p, i) => [i, p.name] as const))('bộ %i %s: lời giải mẫu bấm bằng tay ra ba sao, và không có cách ngắn hơn', (i) => {
    const c = start(); solveByHand(c, i);
    expect(c.sim.solved).toBe(true);
    expect(c.settle().stars).toBe(3);
    const { C, U, goals, par, flip } = PUZZLES[i].puzzle;
    c.play(c.stages[i]);
    const hit = c.sim.explore(C, U, par, !!flip).filter((s) => goals.every(([k, u]) => Math.abs(s.U[k] - u) < 0.02));
    expect(Math.min(...hit.map((s) => s.d))).toBe(par);
  });
  it('ổ pin giữ nguyên mức, đất rút sạch, không có dây thì không nối được', () => {
    expect(join([1, 3], [12, 2], { a: 0, b: 1, flip: false }, [0])).toEqual([12, 12]);
    expect(join([1, 3], [0, 7], { a: 1, b: 0, flip: false }, [0])).toEqual([0, 0]);
    const c = start(); c.play(c.stages[32]);
    expect(c.sim.linked(0, 1)).toBe(true);
    expect(c.sim.linked(0, 2)).toBe(false);
  });
  it('rời sổ tay thì câu đố ngẫu nhiên y như cũ', () => {
    const c = start(); c.play(c.stages[35]); c.leave();
    const a = c.sim; a.seed = 6; a.start(); const b = make('san-dien', SanDienSim, 6);
    expect([a.lv, a.left, a.goals, a.fix]).toEqual([b.lv, b.left, b.goals, b.fix]);
  });
});
