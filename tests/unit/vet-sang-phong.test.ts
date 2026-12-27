import { describe, expect, it } from 'vitest';
import { IDLE_INPUT } from '../../src/core/types';
import { SafeStorage } from '../../src/core/storage';
import { LEVELS } from '../../src/big/vet-sang/levels';
import { kept } from '../../src/big/vet-sang/physics';
import { ROOMS } from '../../src/big/vet-sang/rooms';
import { OK_ERR, VetSangSim } from '../../src/big/vet-sang/sim';
import { solveRoom } from '../../src/big/vet-sang/solve';

describe('60 phòng của Vệt Sáng', () => {
  const ways = ROOMS.map((l) => l.map((r) => solveRoom(r)));
  it('phòng nào cũng qua được, còn chừa khoảng hở', () => { ways.forEach((l, i) => l.forEach((w, j) => expect(w, `${i + 1}.${j + 1}`).not.toBeNull())); });
  it('level 9: cùng một căn phòng, chỉ khác linh kiện và có thêm nhiễu ở giữa', () => {
    const [a, b] = ROOMS[8];
    expect([a.circuit.part, b.circuit.part]).toEqual(['C', 'L']);
    expect(b.noise.slice(0, 2)).toEqual(a.noise);
  });
  it('chính trò chơi chạy theo lời giải của bộ giải thì qua, không chạm nhiễu', () => {
    const s = new VetSangSim(new SafeStorage(null));
    ROOMS.forEach((l, i) => {
      s.level = i; s.start();
      l.forEach((_, j) => {
        for (let k = 0; k < 200 && s.wait > 0; k++) s.update(1 / 60, IDLE_INPUT);
        for (const [dx, du, flip] of ways[i][j]?.acts ?? []) for (let k = 0; k < 6 && !s.clear; k++) s.update(1 / 60, { ...IDLE_INPUT, usingPointer: false, moveX: dx, moveY: -du, keys: flip && !k ? ['Space'] : [] });
        expect([s.hits, s.clear > 0], `${i + 1}.${j + 1}`).toEqual([0, true]);
        for (let k = 0; k < 90 && s.part === j; k++) s.update(1 / 60, IDLE_INPUT);
        expect(s.part).toBe(j + 1);
      });
      // Phép đo: vặn về đúng chuẩn rồi chốt
      s.update(1 / 60, { ...IDLE_INPUT, keys: ['Space'] });
      expect(s.fixed, `${i + 1} chốt khi chưa khớp`).toBe(0);
      for (let k = 0; k < 900 && Math.abs(2 ** (1.5 * s.off) - 1) > 0.012; k++) s.update(1 / 60, { ...IDLE_INPUT, moveX: k % 12 < 9 || Math.abs(s.off) > 0.2 ? -Math.sign(s.off) : 0 });
      s.update(1 / 60, { ...IDLE_INPUT, keys: ['Space'] });
      for (let k = 0; k < 1500 && s.phase === 'playing'; k++) s.update(1 / 60, IDLE_INPUT);
      expect([s.phase, s.stars], LEVELS[i].name).toEqual(['over', 3]);
    });
    expect(OK_ERR).toBe(0.05);
  });
  it('chạm nhiễu thì làm lại đúng phòng đó, chạm nhiều thì đốm chậm lại', () => {
    const s = new VetSangSim(new SafeStorage(null));
    s.level = 5; s.start(); s.open(1);
    for (let k = 0; k < 6000 && s.hits < 6; k++) s.update(1 / 60, { ...IDLE_INPUT, moveY: 1 });
    expect([s.hits, s.part]).toEqual([6, 1]);
    while (s.dead > 0 || s.wait > 0) s.update(1 / 60, IDLE_INPUT);
    const a = s.clock; for (let k = 0; k < 20; k++) s.update(1 / 60, IDLE_INPUT);
    expect(s.clock - a).toBe(16);
  });
  it('phòng sáu tia: xong lượt đầu rồi mới chạm nhiễu thì giữ được lượt đầu', () => {
    const s = new VetSangSim(new SafeStorage(null));
    s.level = 4; s.start(); s.open(2);
    const r = s.room; const first = r.stars.reduce((m, q, i) => (q.g ? m : m | (1 << i)), 0);
    s.got = first | (1 << 3); s.command('again');
    expect(s.got).toBe(first);
    s.got = 1; s.command('again');
    expect(s.got).toBe(0);
    expect(kept(ROOMS[0][2], 7)).toBe(0);
  });
});
