import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { MEDALS } from '../../src/games/medals';
import { PROFILES } from '../../src/games/profiles';
import { daily, dayOf, medalAt, medalsOf, nextGame, saveDay, streak } from '../../src/games/progress';
import { GAME_LIST } from '../../src/games/registry';

describe('huy chương', () => {
  it('game nào cũng có ba mốc tăng dần', () => {
    for (const g of GAME_LIST) {
      const m = MEDALS[g.slug];
      expect(m, g.slug).toBeDefined();
      expect(m[0], g.slug).toBeGreaterThan(0);
      expect(m[1], g.slug).toBeGreaterThan(m[0]);
      expect(m[2], g.slug).toBeGreaterThan(m[1]);
    }
    expect(Object.keys(MEDALS)).toHaveLength(GAME_LIST.length);
  });
  it('đúng mốc thì được, thiếu một điểm thì chưa', () => {
    const [b, , v] = medalsOf('cau-ca');
    expect([medalAt('cau-ca', b - 1), medalAt('cau-ca', b), medalAt('cau-ca', v)]).toEqual([0, 1, 3]);
  });
});

describe('ba game hôm nay', () => {
  it('cùng ngày thì giống nhau, ba kiểu chơi khác nhau', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const day = dayOf(new Date(2027, 0, 1 + i));
      const g = daily(day);
      expect(g).toEqual(daily(day));
      expect(new Set(g.map((q) => PROFILES[q.slug].seg)).size).toBe(3);
      for (const q of g) seen.add(q.slug);
    }
    expect(seen.size).toBeGreaterThan(30);
  });
  it('chuỗi ngày tăng khi xong cả ba, bỏ một ngày thì về không', () => {
    const st = new SafeStorage(null);
    const play = (d: Date): void => { for (const g of daily(dayOf(d))) saveDay(st, g.slug, 1e9, d); };
    const at = (n: number): Date => new Date(2027, 2, n, 20);
    expect(streak(st, at(1))).toBe(0);
    play(at(1));
    expect(streak(st, at(1))).toBe(1);
    expect(streak(st, at(1))).toBe(1);
    expect(streak(st, at(2))).toBe(1);
    play(at(2));
    expect(streak(st, at(2))).toBe(2);
    expect(streak(st, at(4))).toBe(0);
    play(at(4));
    expect(streak(st, at(4))).toBe(1);
  });
  it('điểm dưới huy chương đồng thì chưa tính là xong', () => {
    const st = new SafeStorage(null);
    const d = new Date(2027, 2, 9);
    for (const g of daily(dayOf(d))) saveDay(st, g.slug, medalsOf(g.slug)[0] - 1, d);
    expect(streak(st, d)).toBe(0);
  });
});

describe('thứ tự game', () => {
  it('đi hết danh sách rồi quay lại đầu', () => {
    let slug = GAME_LIST[0].slug;
    const seen = new Set<string>();
    for (let i = 0; i < GAME_LIST.length; i++) { seen.add(slug); slug = nextGame(slug).slug; }
    expect(seen.size).toBe(GAME_LIST.length);
    expect(slug).toBe(GAME_LIST[0].slug);
  });
});
