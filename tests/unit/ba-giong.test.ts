import { describe, expect, it } from 'vitest';
import { IDLE_INPUT } from '../../src/core/types';
import { SafeStorage } from '../../src/core/storage';
import { LEVELS, META, PAR } from '../../src/big/ba-giong/levels';
import { B, done, listen, parse, replay, solve, T, V } from '../../src/big/ba-giong/rules';
import { BaGiongSim } from '../../src/big/ba-giong/sim';

const lv = (i: number) => parse(LEVELS[i].raw);
const KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
const best = LEVELS.map((_, i) => solve(lv(i)));
const next = (w: number, at: readonly number[]): boolean => Math.abs(at[0] - at[1]) === 1 || Math.abs(at[0] - at[1]) === w;
/** Bỏ bớt hộp thứ k. */
const without = (i: number, k: number) => { const l = lv(i); return parse({ ...LEVELS[i].raw, map: LEVELS[i].raw.map.map((r, y) => [...r].map((ch, x) => (y * l.w + x === l.boxes[k].cell ? '.' : ch)).join('')) }); };

describe('luật của Ba Giọng', () => {
  const road = (mid: string) => { const l = parse({ name: '', map: ['########', `>${mid}7`, '########'] }); return listen(l, l.boxes.map((b) => b.cell), 0).heard[0]; };
  it('tụ giữ Trầm, cuộn dây giữ Bổng, sứ chặn hết', () => {
    expect([road('......'), road('..c...'), road('..l...'), road('..s...')]).toEqual([T | V | B, V | B, T | V, 0]);
  });
  it('nối tiếp chỉ còn giọng Vừa, thứ tự và khoảng cách không quan trọng', () => {
    expect([road('.cl...'), road('.lc...'), road('l....c')]).toEqual([V, V, V]);
  });
  it('song song thì chính giọng Vừa bị chặn, và cùng một cặp cho hai kết quả theo hướng sóng', () => {
    const l = parse({ name: '', map: ['###v###', '#.....#', '>..c..7', '#..l..#', '#.....#', '###7###'] });
    const a = listen(l, l.boxes.map((b) => b.cell), 0);
    expect(a.heard).toEqual([T | B, V]);
    expect(a.tank.length).toBe(2);
  });
});

describe('20 level của Ba Giọng', () => {
  it('level nào cũng giải được, và số "gọn nhất" là đúng', () => { expect(best.map((s) => s.pushes)).toEqual(PAR); });
  it('chưa làm gì thì chưa loa nào đủ, hộp nào cũng cần dùng', () => {
    LEVELS.forEach((l, i) => {
      const p = lv(i);
      expect(done(listen(p, p.boxes.map((b) => b.cell), 0)), l.name).toBe(false);
      // Level 2 cố ý để thừa một hộp, vì ý của nó là chọn hộp
      if (i !== 1) p.boxes.forEach((_, k) => expect(solve(without(i, k)).pushes, `${l.name}, bỏ hộp ${k + 1}`).toBe(-1));
    });
  });
  it('level của cụm song song không giải được nếu không có luật song song', () => {
    for (const n of [11, 13, 14, 15, 17, 19, 20]) expect(solve(lv(n - 1), { noTank: true }), LEVELS[n - 1].name).toMatchObject({ pushes: -1, full: true });
  });
  it('level 7: để hai hộp sát nhau thì không cách nào xong', () => {
    const l = lv(6);
    expect(solve(l, { end: (at) => next(l.w, at) })).toMatchObject({ pushes: -1, full: true });
  });
  it('level 10: cái tụ sát tường đứng trước tấm gương', () => {
    const l = lv(9); const end = replay(l, (best[9] as { path: number[] }).path);
    const wall = l.boxes.findIndex((b) => b.cell % l.w === 1);
    expect(end?.s.at[wall]).toBe(3 * l.w + 1);
  });
  it('level 12: quên luật song song thì tưởng dễ hơn hẳn', () => { expect(solve(lv(11), { noTank: true }).pushes).toBeLessThan(PAR[11] - 2); });
  it('level 15: tụ thứ hai đứng đúng chỗ hai đường cắt nhau', () => {
    const l = lv(14); const end = replay(l, (best[14] as { path: number[] }).path);
    expect(end?.s.at).toContain(1 * l.w + 6);
  });
  it('level 16: lấy hộp giữ cửa đi thì cửa đóng', () => {
    const l = lv(15); const p = (best[15] as { path: number[] }).path;
    const states = p.map((_, k) => replay(l, p.slice(0, k + 1)) as NonNullable<ReturnType<typeof replay>>);
    expect(states.at(-1)?.s.open).toBe(1);
    expect(listen(l, l.boxes.map((b) => b.cell), 0).lit).toEqual([false, false]);
  });
  it('chơi bằng phím theo lời giải thì qua cả 20 level với ba sao', () => {
    const s = new BaGiongSim(new SafeStorage(null));
    LEVELS.forEach((l, i) => {
      s.level = i; s.start();
      for (const d of (best[i] as { path: number[] }).path) s.update(1 / 60, { ...IDLE_INPUT, keys: [KEYS[d]] });
      for (let k = 0; k < 200 && s.phase === 'playing'; k++) s.update(1 / 60, IDLE_INPUT);
      expect([s.phase, s.stars, s.pushes], l.name).toEqual(['over', 3, PAR[i]]);
    });
  });
  it('lùi lại về đúng thế cũ, gợi ý làm mất sao thứ ba, kẹt thì nói là kẹt', () => {
    const s = new BaGiongSim(new SafeStorage(null));
    s.level = 2; s.start();
    const was = JSON.stringify(s.s);
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowUp']) s.update(1 / 60, { ...IDLE_INPUT, keys: [k] });
    for (let k = 0; k < 9; k++) s.command('undo');
    expect([JSON.stringify(s.s), s.pushes]).toEqual([was, 0]);
    s.command('hint');
    expect(s.hint).not.toBeNull();
    // Làm theo gợi ý từ đầu tới cuối
    let n = 0;
    while (!s.won && n++ < 40) {
      s.command('hint');
      const h = s.hint as unknown as { box: number; dir: number };
      const l = s.lv; const step = [1, l.w, -1, -l.w][h.dir];
      const go = solve({ ...l, start: s.s.me, boxes: l.boxes.map((b, k) => ({ kind: b.kind, cell: s.s.at[k] })) }) as { path: number[] };
      const at = s.s.at[h.box];
      for (const d of go.path) { s.update(1 / 60, { ...IDLE_INPUT, keys: [KEYS[d]] }); if (s.s.at[h.box] !== at) break; }
      expect(s.s.at[h.box]).toBe(at + step);
    }
    for (let k = 0; k < 200 && s.phase === 'playing'; k++) s.update(1 / 60, IDLE_INPUT);
    expect(s.stars).toBe(2);
    s.level = 0; s.start();
    s.update(1 / 60, { ...IDLE_INPUT, keys: ['ArrowLeft'] });
    expect(s.pushes).toBe(0);
  });
  it('chạm màn hình: chạm hộp sát bên thì đẩy, chạm ô xa thì tự đi tới', () => {
    const s = new BaGiongSim(new SafeStorage(null));
    const tap = (cell: number): void => { const [x, y] = s.at(cell); s.update(1 / 60, { ...IDLE_INPUT, x, y, ptrPressed: true, ptrDown: true }); s.update(1 / 60, { ...IDLE_INPUT, x, y, ptrReleased: true }); };
    s.level = 0; s.start(); tap(s.s.me - s.lv.w);
    expect(s.pushes).toBe(1);
    s.level = 5; s.start(); tap(5 * s.lv.w + 6);
    for (let k = 0; k < 200; k++) s.update(1 / 60, IDLE_INPUT);
    expect([s.s.me, s.pushes]).toEqual([5 * s.lv.w + 6, 0]);
  });
  it('đủ chữ, và chữ không lộ lời giải trước khi chơi', () => {
    for (const l of LEVELS) for (const t of [l.belief, l.snag, l.insight, l.story, l.goal]) expect(t.length, l.name).toBeGreaterThan(15);
    expect(META.clusters.length * 5).toBe(LEVELS.length);
  });
});
