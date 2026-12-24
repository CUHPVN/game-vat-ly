import { describe, expect, it } from 'vitest';
import { GAME_LIST } from '../../src/games/registry';
import { KhuPhoSim } from '../../src/games/khu-pho/sim';
import { LissajousSim } from '../../src/games/trom-lissajous/sim';
import { CASES, simOf } from '../cases';
import { humanPlay, SKILLS } from '../human';
import { make, run } from '../play';

describe.each(GAME_LIST.map((g) => g.slug).filter((k) => CASES[k].first))('nhịp chơi: %s', (slug) => {
  const { first = 0, lasts = 0 } = CASES[slug];
  it('tay chậm và run vẫn có điểm sớm, không thua ngay', () => {
    for (const seed of [1, 2, 3]) {
      const f = humanPlay(make(slug, simOf(slug), seed), slug, SKILLS[0], 200, seed);
      expect(f.firstScore).toBeGreaterThan(0);
      expect(f.firstScore).toBeLessThan(first);
      expect(f.secs).toBeGreaterThan(lasts);
    }
  }, 60000);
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
