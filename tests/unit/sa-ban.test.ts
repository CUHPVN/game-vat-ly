import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { IDLE_INPUT } from '../../src/core/types';
import { BOARDS } from '../../src/games/chay-tau/boards';
import { SaBan } from '../../src/games/chay-tau/campaign';
import { ChayTauSim, G } from '../../src/games/chay-tau/sim';
import { DT, make } from '../play';

const start = (): SaBan => { const s = make('chay-tau', ChayTauSim); return new SaBan(s, new SafeStorage(null)); };
/** Bấm Chạy rồi đợi tới khi xong hoặc phải quay lại bàn. */
const go = (c: SaBan): boolean => {
  c.sim.update(DT, { ...IDLE_INPUT, altPressed: true, altDown: true });
  for (let i = 0; i < 60 * 40 && c.sim.phase === 'playing' && !c.sim.plan; i++) c.sim.update(DT, IDLE_INPUT);
  return c.sim.phase === 'over';
};

describe('Sa bàn điều độ', () => {
  it(`có ${BOARDS.length} màn, tên không trùng, cả đáp án nằm gọn trên tờ giấy`, () => {
    expect(BOARDS.length).toBeGreaterThanOrEqual(36);
    expect(new Set(BOARDS.map((b) => b.name)).size).toBe(BOARDS.length);
  });
  it.each(BOARDS.map((b, i) => [i, b.name] as const))('màn %i %s: chưa xếp thì vướng, xếp theo đáp án thì ba sao', (i) => {
    const c = start();
    const st = c.stages[i];
    c.play(st);
    const s = c.sim;
    expect(s.plan).toBe(true);
    expect(s.clash.length).toBeGreaterThan(0);
    expect(go(c)).toBe(false);
    // Đâm xong thì quay lại bàn với đúng lịch cũ
    for (let k = 0; k < 200 && !s.plan; k++) s.update(DT, IDLE_INPUT);
    expect(s.trains).toHaveLength(BOARDS[i].board.trains.length);
    s.trains.forEach((q, j) => { q.wait = [...(BOARDS[i].board.sol?.[j] ?? [])]; });
    s.update(DT, IDLE_INPUT);
    const last = Math.max(...s.trains.map((q) => { const n = s.nodes(q); return n[n.length - 1].at; }));
    expect(last).toBeLessThan(G.sec);
    expect(go(c)).toBe(true);
    expect(c.settle().stars).toBe(3);
  });
  it('kẹt một màn vẫn đi tiếp được, và chế độ cơ bản không bị đụng tới', () => {
    const c = start();
    expect(c.stages.filter((s) => c.open(s))).toHaveLength(1);
    c.save.stars.sb1 = 1;
    expect(c.open(c.stages[1]) && c.open(c.stages[2])).toBe(true);
    expect(c.open(c.stages[3])).toBe(false);
    c.play(c.stages[0]);
    c.leave();
    c.sim.start();
    expect(c.sim.board).toBeNull();
    expect(c.sim.stations).toHaveLength(5);
    expect(c.sim.best).toBe(0);
  });
});
