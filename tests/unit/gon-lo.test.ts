import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { GiaiGon } from '../../src/games/gon-culong/campaign';
import { HOLES } from '../../src/games/gon-culong/holes';
import { GonSim } from '../../src/games/gon-culong/sim';
import { make, run } from '../play';

const start = (): GiaiGon => new GiaiGon(make('gon-culong', GonSim), new SafeStorage(null));
/** Đánh lời giải mẫu bằng đúng thao tác của người chơi: đổi dấu, kéo, thả, bấm lúc bóng lăn. */
const playSolution = (c: GiaiGon, i: number): void => {
  c.play(c.stages[i]);
  const sol = HOLES[i].hole.sol;
  const s = c.sim;
  let step = 0; let roll = 0; let was = 0;
  run(s, () => {
    if (s.sink > 0) return {};
    if (s.used !== was) { was = s.used; step = 0; roll = 0; }
    if (s.moving) { const k = sol[s.used - 1]; const press = !!k && k.flip >= 0 && roll === Math.round(k.flip * 60); roll += 1; return { btnDown: press, x: 480, y: 293 }; }
    const k = sol[s.used];
    if (!k) return {};
    if (s.ball.sign && s.ball.sign !== k.sign) return { altDown: step++ % 2 === 0 };
    const pull = k.v / 3.6 + 14;
    const at = { x: s.ball.x - Math.cos(k.a) * pull, y: s.ball.y - Math.sin(k.a) * pull };
    step += 1;
    return step < 3 ? { x: s.ball.x, y: s.ball.y } : { ...at, btnDown: step < 8 };
  }, () => 0, 60);
};

describe('Bốn mươi lỗ', () => {
  it('đủ bốn mươi lỗ, tên không trùng, bóng và lỗ nằm trong sân', () => {
    expect(HOLES).toHaveLength(40);
    expect(new Set(HOLES.map((h) => h.name)).size).toBe(40);
    for (const h of HOLES) for (const [x, y] of [h.hole.ball, h.hole.cup, ...h.hole.coins]) { expect(x).toBeGreaterThan(60); expect(x).toBeLessThan(900); expect(y).toBeGreaterThan(90); expect(y).toBeLessThan(496); }
  });
  it.each(HOLES.map((h, i) => [i, h.name] as const))('lỗ %i %s: lời giải mẫu đánh bằng tay vào đúng chuẩn', (i) => {
    const c = start(); playSolution(c, i);
    expect(c.sim.holeIn).toBe(true);
    expect(c.sim.used).toBeLessThanOrEqual(HOLES[i].hole.par);
    expect(c.settle().stars).toBeGreaterThanOrEqual(2);
  });
  it('sao được cộng dồn qua nhiều lượt', () => {
    const c = start(); playSolution(c, 1); c.settle();
    c.play(c.stages[1]); c.sim.used = 5; c.sim.got = 3; c.sim.holeIn = true; c.sim.phase = 'over';
    expect(c.settle().stars).toBe(3);
  });
  it('rơi xuống nước thì về chỗ cũ và mất gậy; tấm xám làm mất điện; cửa khác màu chặn bóng', () => {
    const c = start(); const s = c.sim;
    c.play(c.stages[11]);
    expect(s.trace({ x: 300, y: 160 }, { a: 0, v: 600, sign: 1, flip: -1 }).end).toBe('water');
    c.play(c.stages[30]);
    expect(s.trace({ x: 130, y: 293 }, { a: 0, v: 400, sign: 1, flip: -1 }).sign).toBe(0);
    c.play(c.stages[20]);
    expect(s.trace({ x: 130, y: 293 }, { a: 0, v: 690, sign: -1, flip: -1 }).x).toBeLessThan(300);
    expect(s.trace({ x: 130, y: 293 }, { a: 0, v: 690, sign: 1, flip: -1 }).x).toBeGreaterThan(320);
  });
  it('rời giải thì sân ngẫu nhiên y như cũ', () => {
    const c = start(); c.play(c.stages[25]); c.leave();
    const a = c.sim; a.seed = 9; a.start(); const b = make('gon-culong', GonSim, 9);
    expect([a.posts, a.walls, a.cup, a.ball, a.gates, a.bank]).toEqual([b.posts, b.walls, b.cup, b.ball, b.gates, b.bank]);
  });
});
