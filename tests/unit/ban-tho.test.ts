import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { BanTho } from '../../src/games/xep-mach/campaign';
import { JOBS } from '../../src/games/xep-mach/jobs';
import { solve } from '../../src/games/xep-mach/circuit';
import { BX, BY, CELL, N, readJob, TRAY_X, XepMachSim } from '../../src/games/xep-mach/sim';
import { make, run } from '../play';

const start = (): BanTho => new BanTho(make('xep-mach', XepMachSim), new SafeStorage(null));
/** Kéo thả từng khối về đúng chỗ trong hình vẽ, bằng con trỏ như người chơi. */
const solveByHand = (c: BanTho, i: number, max = 99): void => {
  c.play(c.stages[i]);
  const s = c.sim; const plan = readJob(JOBS[i]).pieces;
  const key = (p: { cells: [number, number][]; lamp: number; hue: number }): string => JSON.stringify([p.cells, p.lamp, p.hue]);
  let step = 0; let done = 0; let k = -1; let q = plan[0];
  run(s, () => {
    if (s.flash > 0 || (step === 0 && (done >= max || !plan.length))) return {};
    if (step === 0) {
      // Trong mỗi đợt, khối đóng kín mạch phải đặt sau cùng
      const now = plan.filter((p) => p.step === plan[0].step);
      const can = now.map((p) => ({ p, k: s.tray.findIndex((t) => t && key(t) === key(p.piece)) })).filter((o) => o.k >= 0);
      const shut = (list: typeof now): boolean => { const g = s.grid.map((v) => v === 1 || v === 2); for (const p of list) for (const [x, y] of p.piece.cells) g[(p.y + y) * N + p.x + x] = true; return !!solve(g, N, s.left, s.right); };
      const last = now.find((p) => !shut(now.filter((r) => r !== p)));
      const o = can.find((c1) => now.length === 1 || c1.p !== last);
      if (!o) return {};
      ({ p: q, k } = o);
      plan.splice(plan.indexOf(q), 1);
    }
    step += 1;
    if (step === 1) return { x: TRAY_X, y: s.trayY(k) };
    if (step === 2) return { x: TRAY_X, y: s.trayY(k), btnDown: true };
    const at = { x: BX + (q.x + q.piece.w / 2) * CELL, y: BY + (q.y + q.piece.h / 2) * CELL + 34 };
    if (step < 6) return { ...at, btnDown: true };
    step = 0; done += 1;
    return at;
  }, () => 0, 40);
};

describe('Bàn thợ', () => {
  it('ba mươi bàn, hình vẽ đúng khổ, khối liền nhau', () => {
    expect(JOBS).toHaveLength(30);
    expect(new Set(JOBS.map((j) => j.name)).size).toBe(30);
    for (const j of JOBS) {
      for (const rows of j.steps) { expect(rows.length).toBeLessThanOrEqual(N); for (const r of rows) expect(r, j.name).toHaveLength(N); }
      for (const { piece } of readJob(j).pieces) {
        expect(piece.cells.length, j.name).toBeLessThanOrEqual(5);
        const seen = [piece.cells[0]];
        for (const [x, y] of seen) for (const c of piece.cells) if (!seen.includes(c) && Math.abs(c[0] - x) + Math.abs(c[1] - y) === 1) seen.push(c);
        expect(seen.length, `${j.name}: khối rời`).toBe(piece.cells.length);
      }
    }
  });
  it.each(JOBS.map((j, i) => [i, j.name] as const))('bàn %i %s: xếp theo hình là sạch bàn, ba sao', (i) => {
    const c = start(); solveByHand(c, i);
    expect(c.sim.solved).toBe(true);
    expect(c.sim.waste).toBe(0);
    expect(c.settle().stars).toBe(3);
  });
  it('lùi lại trả nguyên bàn cũ', () => {
    const c = start(); solveByHand(c, 3, 2); const s = c.sim;
    expect(s.stock).toBe(2);
    s.back(); s.back();
    expect(s.stock).toBe(4);
    expect(s.grid).toEqual(readJob(JOBS[3]).grid);
  });
  it('rời bàn thợ thì bàn vô tận y như cũ', () => {
    const c = start(); c.play(c.stages[9]); c.leave();
    const a = c.sim; a.seed = 4; a.start(); const b = make('xep-mach', XepMachSim, 4);
    expect([a.grid, a.tray, a.left, a.right, a.target]).toEqual([b.grid, b.tray, b.left, b.right, b.target]);
  });
});
