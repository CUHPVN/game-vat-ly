import { describe, expect, it } from 'vitest';
import type { Sim } from '../../src/core/sim';
import type { SafeStorage } from '../../src/core/storage';
import type { GameMeta } from '../../src/core/types';
import { CauTuSim } from '../../src/games/cau-tu/sim';
import { CongHuongSim } from '../../src/games/cong-huong/sim';
import { DuSim } from '../../src/games/du-cat-canh/sim';
import { HaiDangSim } from '../../src/games/hai-dang/sim';
import { KhuPhoSim } from '../../src/games/khu-pho/sim';
import { LuotSongSim } from '../../src/games/luot-song/sim';
import { NhayTuSim } from '../../src/games/nhay-tu/sim';
import { LissajousSim } from '../../src/games/trom-lissajous/sim';
import { humanPlay, SKILLS } from '../human';
import { make, run } from '../play';

type Ctor = new (m: GameMeta, st: SafeStorage, seed: number) => Sim;
/** first: người mới phải có điểm trong ngần này giây. lasts: ván của người mới không được kết thúc sớm hơn. */
const CASES: { slug: string; C: Ctor; first: number; lasts: number }[] = [
  { slug: 'cau-tu', C: CauTuSim, first: 8, lasts: 60 },
  { slug: 'khu-pho', C: KhuPhoSim, first: 25, lasts: 90 },
  { slug: 'hai-dang', C: HaiDangSim, first: 8, lasts: 90 },
  { slug: 'du-cat-canh', C: DuSim, first: 25, lasts: 90 },
  { slug: 'luot-song', C: LuotSongSim, first: 5, lasts: 90 },
  { slug: 'nhay-tu', C: NhayTuSim, first: 4, lasts: 45 },
  { slug: 'trom-lissajous', C: LissajousSim, first: 80, lasts: 90 },
  { slug: 'cong-huong', C: CongHuongSim, first: 12, lasts: 60 },
];

describe.each(CASES)('nhịp chơi: $slug', ({ slug, C, first, lasts }) => {
  it('tay chậm và run vẫn có điểm sớm, không thua ngay', () => {
    for (const seed of [1, 2, 3]) {
      const f = humanPlay(make(slug, C, seed), slug, SKILLS[0], 200, seed);
      expect(f.firstScore).toBeGreaterThan(0);
      expect(f.firstScore).toBeLessThan(first);
      expect(f.secs).toBeGreaterThan(lasts);
    }
  }, 30000);
});

describe('Khu Phố: không bao giờ kẹt bàn', () => {
  /** Đếm các lần có nhà chờ mà không nối nổi, trong suốt một ván. */
  const stuckIn = (s: KhuPhoSim, skill: number, seed: number): number => {
    let bad = 0;
    let key = '';
    const step = s.update.bind(s);
    s.update = (dt, input) => {
      step(dt, input);
      const now = s.grid.map((t) => t.type + (t.house ? 1 : 0)).join('');
      if (now === key || s.busy > 0) return;
      key = now;
      if (s.stuckHouses().length > 0 || s.findLoops().length === 0) bad += 1;
    };
    humanPlay(s, 'khu-pho', SKILLS[skill], 200, seed);
    return bad;
  };
  it('mọi nhà đang chờ luôn có vòng nối được và đủ điện', () => {
    for (let seed = 1; seed <= 12; seed++) expect(stuckIn(make('khu-pho', KhuPhoSim, seed), seed % 2, seed)).toBe(0);
  }, 60000);
  it('vòng dự phòng nối được kể cả khi 7 nhà cùng chờ', () => {
    const s = make('khu-pho', KhuPhoSim, 3);
    for (const t of s.grid) t.house = null;
    const spots = s.grid.filter((t) => t.type !== 'B').slice(0, 7);
    for (const t of spots) t.house = { ttl: 20, max: 20 };
    (s as unknown as { stampLoop: () => void }).stampLoop();
    expect(s.grid.filter((t) => t.house)).toHaveLength(7);
    expect(s.stuckHouses()).toEqual([]);
  });
});

describe('Siêu Trộm: khoá nào cũng khó như nhau', () => {
  it('bề rộng vùng đúng trên núm không phụ thuộc trở kháng', () => {
    const width = (z: number): number => {
      const s = make('trom-lissajous', LissajousSim);
      let n = 0;
      for (let d = 0; d <= 1; d += 0.0005) {
        s.locks = [{ part: 'C', knob: 'R0', z, r0: 0, f: 1000, open: false }];
        s.li = 0;
        s.dial = d;
        (s as unknown as { applyDial: () => void }).applyDial();
        if (s.error < s.tol) n += 1;
      }
      return n * 0.0005;
    };
    expect(width(25)).toBeCloseTo(width(95), 2);
  });
  it('núp mãi thì trời sáng, mất túi', () => {
    const s = run(make('trom-lissajous', LissajousSim), () => ({}), () => 0, 95);
    expect(s.night).toBe(2);
    expect(s.score).toBe(0);
  });
});
