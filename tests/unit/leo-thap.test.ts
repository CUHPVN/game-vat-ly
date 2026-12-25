import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { LeoThap } from '../../src/games/dau-bai-ohm/campaign';
import { OhmSim } from '../../src/games/dau-bai-ohm/sim';
import { COLS, TowerSim } from '../../src/games/dau-bai-ohm/tower';
import { cardDesc, cardName, FOES, K, KITS, RELICS } from '../../src/games/dau-bai-ohm/tower-data';
import { BOTS } from '../bots.js';
import { make, run } from '../play';

const bot = BOTS['dau-bai-ohm'];
const start = (xp = 0, runs = 0): LeoThap => { const c = new LeoThap(make('dau-bai-ohm', TowerSim), new SafeStorage(null)); c.save.flags.xp = xp; c.save.runs = runs; return c; };
const climb = (c: LeoThap, secs: number): void => { const mem = {}; run(c.sim, (s, t) => bot.think(s, t, mem), (s) => bot.choose(s), secs); };
/** Bày sẵn một trận với các lá mong muốn trên tay. */
const duel = (relics: string[] = []): TowerSim => {
  const c = start(200); c.play(c.stages[0]); c.sim.choose(0);
  const s = c.sim; const r = s.run!; r.relics = relics; r.map[0][0].kind = 'fight';
  (s as unknown as { enterNode(i: number): void }).enterNode(0);
  s.enemy.armor = 0; s.enemy.gnaw = 0; s.fuse = 8;
  return s;
};
const put = (s: TowerSim, atk: number[], def: number[] = []): void => { s.cards = [...atk.map((r, i) => ({ id: 900 + i, r, zone: 'atk' as const, x: 0, y: 0 })), ...def.map((r, i) => ({ id: 950 + i, r, zone: 'def' as const, x: 0, y: 0 }))]; };

describe('Leo tháp Sét', () => {
  it('ván thường không đổi một li so với lớp gốc', () => {
    for (const seed of [1, 2, 3]) {
      const a = make('dau-bai-ohm', OhmSim, seed); const b = make('dau-bai-ohm', TowerSim, seed);
      const ma = {}; const mb = {};
      run(a, (s, t) => bot.think(s, t, ma), (s) => bot.choose(s), 120); run(b, (s, t) => bot.think(s, t, mb), (s) => bot.choose(s), 120);
      expect(b.debug()).toEqual(a.debug());
      expect(b.score).toBe(a.score);
    }
  });
  it('bản đồ nào cũng đi được từ mọi ô tới trùm, không ô nào mồ côi, đường không cắt nhau, đủ chợ, rương, tinh anh', () => {
    for (let k = 0; k < 60; k++) {
      const c = start(0, k); c.play(c.stages[0]);
      const m = c.sim.run!.map;
      expect(m).toHaveLength(COLS);
      expect(m[COLS - 1][0].kind).toBe('boss');
      expect(m[COLS - 2].every((n) => n.kind === 'rest')).toBe(true);
      for (let i = 0; i < COLS - 1; i++) {
        for (const n of m[i]) { expect(n.to.length).toBeGreaterThan(0); for (const j of n.to) expect(m[i + 1][j]).toBeDefined(); }
        m[i + 1].forEach((_, j) => expect(m[i].some((n) => n.to.includes(j))).toBe(true));
        for (const a of m[i]) for (const b of m[i]) if (b.row > a.row) for (const x of a.to) for (const y of b.to) expect(m[i + 1][x].row).toBeLessThanOrEqual(m[i + 1][y].row);
      }
      const kinds = m.flat().map((n) => n.kind);
      expect(kinds).toContain('shop'); expect(kinds).toContain('chest');
      expect(kinds.filter((q) => q === 'elite').length).toBeGreaterThanOrEqual(2);
    }
  });
  it('lá đặc biệt đúng như chữ ghi trên lá', () => {
    let s = duel();
    put(s, [6, 6]); expect(s.amps).toBeCloseTo(4);
    put(s, [6, 6, K.pin]); expect(s.amps).toBeCloseTo(6);
    put(s, [K.ntc]); expect(s.amps).toBeCloseTo(1);
    put(s, [K.ntc + 2]); expect(s.amps).toBeCloseTo(3);
    put(s, [6], [K.cuon]); expect(s.shield).toBe(10);
    s.enemy.volts = [20, 60]; s.turn = 2; expect(s.shield).toBe(30);
    s.enemy.armor = 3; put(s, [6]); expect(s.damage).toBe(0); put(s, [6, K.diot]); expect(s.damage).toBe(2);
    s = duel(['ung', 'role']); put(s, [], [12]); expect(s.body).toBe(5); expect(s.shield).toBe(26);
    s = duel(['bduc']); s.fuse = 4; put(s, [3]); expect(s.damage).toBe(8);
    s = duel(['thu']); s.enemy.volts = [200]; put(s, [], [18 as number]); expect(s.incoming).toBe(Math.round(120 / 20));
  });
  it('tụ nạp lượt này thì đòn sau mới mạnh', () => {
    const s = duel(); s.enemy.hp = s.enemy.max = 500; s.hp = 50; s.enemy.volts = [1];
    put(s, [K.tu]); s.fire(); run(s, () => ({}), () => 0, 3);
    expect(s.charge).toBe(9);
    s.fuse = 8; put(s, [6]); expect(s.damage).toBe(2 + 9);
    s.fire(); run(s, () => ({}), () => 0, 3);
    expect(s.charge).toBe(0);
  });
  it('tắt máy giữa chừng rồi leo tiếp đúng chỗ, đúng bộ bài', () => {
    const st = new SafeStorage(null);
    const c = new LeoThap(make('dau-bai-ohm', TowerSim), st); c.play(c.stages[0]);
    // Leo tới khi đứng trên bản đồ ở chặng thứ tư
    const mem = {};
    run(c.sim, (s, t) => (s.onMap && s.run!.col >= 3 ? {} : bot.think(s, t, mem)), (s) => bot.choose(s), 400);
    expect(c.sim.onMap).toBe(true);
    const was = structuredClone(c.sim.run!);
    expect(was.col).toBeGreaterThanOrEqual(0);
    c.leave();
    const d = new LeoThap(make('dau-bai-ohm', TowerSim), st);
    expect(d.playLabel).toBe('Leo tiếp');
    d.play(d.next());
    expect(d.sim.onMap).toBe(true);
    expect(d.sim.run).toEqual(was);
  });
  it('ngã thì chuyến đó mất hẳn, số chặng vẫn cộng dồn', () => {
    const c = start(); c.play(c.stages[0]); climb(c, 30);
    c.sim.hp = 1; c.sim.maxHp = 1; c.sim.run!.hp = 1; c.sim.run!.maxHp = 1;
    climb(c, 2000);
    expect(c.sim.phase).toBe('over');
    const floors = c.sim.run!.floors;
    c.settle();
    expect(c.xp).toBe(floors);
    expect(c.playLabel).toBe('Leo');
    expect(c.sim.best).toBe(0);
  });
  it('chơi khéo thì lên được đỉnh, bậc cao khó hơn bậc thấp', () => {
    const wins = (rank: number): number => { let n = 0; for (let i = 0; i < 16; i++) { const c = start(0, i * 5); for (let k = 1; k < rank; k++) c.save.stars[`b${k}`] = 1; c.play(c.stages[rank - 1]); climb(c, 3000); if (c.sim.won) n += 1; } return n; };
    const low = wins(1);
    expect(low).toBeGreaterThanOrEqual(4);
    expect(wins(10)).toBeLessThan(low);
  });
  it('dữ liệu đủ chữ, mã không trùng', () => {
    expect(new Set(RELICS.map((r) => r.id)).size).toBe(RELICS.length);
    for (const k of KITS) for (const r of k.deck) { expect(cardName(r)).not.toMatch(/undefined|NaN/); expect(cardDesc(r)).not.toMatch(/undefined|NaN/); }
    for (const a of FOES) for (const f of [...a.normal, ...a.elite, ...a.boss]) { expect(f.note.length).toBeLessThanOrEqual(68); expect(f.volts.length).toBeGreaterThan(0); }
  });
});
