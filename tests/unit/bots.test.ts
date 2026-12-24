import { describe, expect, it } from 'vitest';
import type { Sim } from '../../src/core/sim';
import type { SafeStorage } from '../../src/core/storage';
import type { GameMeta } from '../../src/core/types';
import { CauTuSim } from '../../src/games/cau-tu/sim';
import { CongHuongSim } from '../../src/games/cong-huong/sim';
import { OhmSim } from '../../src/games/dau-bai-ohm/sim';
import { DuSim } from '../../src/games/du-cat-canh/sim';
import { HaiDangSim } from '../../src/games/hai-dang/sim';
import { KhuPhoSim } from '../../src/games/khu-pho/sim';
import { LuotSongSim } from '../../src/games/luot-song/sim';
import { NhayTuSim } from '../../src/games/nhay-tu/sim';
import { LissajousSim } from '../../src/games/trom-lissajous/sim';
import { BOTS } from '../bots.js';
import { make, run } from '../play';

type Any = Sim & { [k: string]: unknown };
type Ctor = new (m: GameMeta, st: SafeStorage, seed: number) => Sim;

/** Mỗi game: người biết chơi phải đi xa hơn hẳn người không làm gì, và ván nào cũng phải kết thúc được khi bỏ mặc. */
const CASES: { slug: string; C: Ctor; secs: number; good: (s: Any) => boolean; idleEnds: number }[] = [
  { slug: 'cau-tu', C: CauTuSim, secs: 240, good: (s) => (s.trucks as number) >= 4, idleEnds: 80 },
  { slug: 'khu-pho', C: KhuPhoSim, secs: 90, good: (s) => (s.served as number) >= 10 && (s.lives as number) > 0, idleEnds: 90 },
  { slug: 'dau-bai-ohm', C: OhmSim, secs: 400, good: (s) => (s.fight as number) >= 5, idleEnds: Infinity },
  { slug: 'hai-dang', C: HaiDangSim, secs: 150, good: (s) => (s.wave as number) >= 5, idleEnds: 60 },
  { slug: 'du-cat-canh', C: DuSim, secs: 260, good: (s) => (s.bestJump as number) >= 600, idleEnds: Infinity },
  { slug: 'luot-song', C: LuotSongSim, secs: 200, good: (s) => (s.stars as number[]).length === 3, idleEnds: 40 },
  { slug: 'nhay-tu', C: NhayTuSim, secs: 60, good: (s) => (s.jumps as number) >= 12, idleEnds: Infinity },
  { slug: 'trom-lissajous', C: LissajousSim, secs: 200, good: (s) => s.score >= 1500, idleEnds: 260 },
  { slug: 'cong-huong', C: CongHuongSim, secs: 120, good: (s) => (s.wave as number) >= 4, idleEnds: 60 },
];

describe.each(CASES)('$slug', ({ slug, C, secs, good, idleEnds }) => {
  const bot = BOTS[slug];
  const play = (seed: number): Any => {
    const mem = {};
    return run(make(slug, C, seed), (s, t) => bot.think(s, t, mem), (s) => bot.choose(s), secs) as Any;
  };
  it('chơi đúng cách thì đi xa được', () => {
    const wins = [1, 2, 3].filter((seed) => good(play(seed)));
    expect(wins.length).toBeGreaterThanOrEqual(2);
  }, 30000);
  it('cùng seed và cùng thao tác thì ra đúng một kết quả', () => {
    expect(play(5).debug()).toEqual(play(5).debug());
  }, 30000);
  it.skipIf(idleEnds === Infinity)('bỏ mặc thì thua', () => {
    expect(run(make(slug, C, 1), () => ({}), () => 0, idleEnds).phase).toBe('over');
  });
});
