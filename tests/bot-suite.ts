import { describe, expect, it } from 'vitest';
import { GAME_LIST } from '../src/games/registry';
import { BOTS } from './bots.js';
import { type Any, CASES, simOf } from './cases';
import { make, run } from './play';

/** Chia game ra nhiều tệp kiểm thử để Vitest chạy song song. */
const PARTS = 4;

/** Mỗi game: người biết chơi phải đi xa hơn hẳn người không làm gì, và ván nào cũng phải kết thúc được khi bỏ mặc. */
export const botSuite = (part: number): void => describe.each(GAME_LIST.map((g) => g.slug).filter((_, i) => i % PARTS === part))('%s', (slug) => {
  const { secs, good, idleEnds } = CASES[slug];
  const C = simOf(slug);
  const bot = BOTS[slug];
  const play = (seed: number): Any => {
    const mem = {};
    return run(make(slug, C, seed), (s, t) => bot.think(s, t, mem), (s) => bot.choose(s), secs) as Any;
  };
  it('chơi đúng cách thì đi xa được', () => {
    const wins = [1, 2, 3].filter((seed) => good(play(seed)));
    expect(wins.length).toBeGreaterThanOrEqual(2);
  }, 60000);
  it('cùng seed và cùng thao tác thì ra đúng một kết quả', () => {
    expect(play(5).debug()).toEqual(play(5).debug());
  }, 60000);
  it.skipIf(idleEnds === Infinity)('bỏ mặc thì thua', () => {
    expect(run(make(slug, C, 1), () => ({}), () => 0, idleEnds).phase).toBe('over');
  });
});
