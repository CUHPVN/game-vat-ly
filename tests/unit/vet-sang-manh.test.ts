import { describe, expect, it } from 'vitest';
import { kept, type Room } from '../../src/big/vet-sang/physics';
import { ROOMS } from '../../src/big/vet-sang/rooms';
import { lazy, type Limit, solveRoom } from '../../src/big/vet-sang/solve';

/** Bỏ một mánh đi thì phòng không qua được nữa, kể cả khi làm từng lượt một nhờ chỗ giữ tia. */
const cannot = (n: number, room: number, lim: Limit): void => {
  const r = ROOMS[n - 1][room - 1];
  const first = r.stars.reduce((m, q, i) => (q.g ? m : m | (1 << i)), 0);
  const half: Room = { ...r, stars: r.stars.filter((q) => !q.g) };
  const whole = kept(r, first) === 0;
  const a = solveRoom(whole ? r : half, lim, 26, 0);
  const b = whole || !a ? a : solveRoom(r, { ...lim, from: { n: 0, t: Math.round(((r.t0 ?? 0) + 1) * 10), u: Math.round(((r.u0 ?? 0.1) - 0.1) * 20), inv: false, got: first } }, 26, 0);
  expect(b, `${n}.${room}`).toBeNull();
};

describe('mánh của từng phòng then chốt là bắt buộc', () => {
  it('giữ yên hai núm thì không phòng then chốt nào qua được', () => { ROOMS.forEach((l, i) => { for (const j of [1, 2]) expect(lazy(l[j]), `${i + 1}.${j + 1}`).toBe(false); }); });
  // Mỗi phòng một mục, vì phải thử hết mọi cách trong 26 giây chơi
  it('level 2 không thu nhỏ thì không qua', () => { cannot(2, 2, { fixU: true }); }, 60_000);
  it.each([3, 8, 10])('level %i không đảo kênh thì không qua', (n) => { cannot(n, 2, { noInv: true }); }, 60_000);
  it.each([12, 14, 15, 17, 19])('level %i không đi qua cộng hưởng thì không qua', (n) => { cannot(n, 2, { stay: true }); }, 60_000);
});
