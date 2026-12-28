import { describe, expect, it } from 'vitest';
import { TOURS as BA_GIONG } from '../../src/big/ba-giong/tour';
import { BaGiongSim } from '../../src/big/ba-giong/sim';
import { VetSangSim } from '../../src/big/vet-sang/sim';
import { TOURS as VET_SANG } from '../../src/big/vet-sang/tour';
import type { Sim } from '../../src/core/sim';
import { SafeStorage } from '../../src/core/storage';
import { GAME_LIST, GAMES } from '../../src/games/registry';
import { forTouch } from '../../src/shell/words';
import type { Step, Tour } from '../../src/tour/types';
import { simOf } from '../cases';
import { follow, type Trail } from '../follow';
import { make } from '../play';

const files = import.meta.glob<Tour<Sim>>('../../src/games/*/tour.ts', { eager: true, import: 'TOUR' });
const tourOf = (slug: string): Tour<Sim> => files[`../../src/games/${slug}/tour.ts`];
const SEEDS = [1, 7, 42];

describe('người mới chỉ làm theo bàn tay thì xong hết các bước', () => {
  it('game nào cũng có bàn tay chỉ', () => {
    expect(GAME_LIST.map((g) => g.slug).filter((s) => !tourOf(s)?.length)).toEqual([]);
  });
  const check = (name: string, r: Trail): void => {
    expect(`${name}: ${r.done}/${r.of} bước, ${r.phase}, ngoài cảnh ${r.off.slice(0, 2)}`).toBe(`${name}: ${r.of}/${r.of} bước, playing, ngoài cảnh `);
    expect(r.secs).toBeLessThan(45);
  };
  it.each(GAME_LIST.map((g) => g.slug))('%s', (slug) => {
    for (const seed of SEEDS) check(`ván ${seed}`, follow(make(slug, simOf(slug), seed), tourOf(slug)));
  });
  it('ba-giong, hai level đầu', () => {
    for (const k of [0, 1]) {
      const sim = new BaGiongSim(new SafeStorage(null), 1);
      sim.level = k; sim.prime(); sim.start();
      check(`level ${k + 1}`, follow(sim, BA_GIONG[k]));
    }
  });
  it('vet-sang, level đầu và level có Đảo kênh', () => {
    const sim = new VetSangSim(new SafeStorage(null), 1);
    sim.level = 0; sim.prime(); sim.start();
    check('hai núm', follow(sim, VET_SANG[0]));
    sim.open(3);
    check('phép đo', follow(sim, VET_SANG[0].slice(2).map((q) => ({ ...q, later: false }))));
    expect(sim.err).toBeLessThan(0.05);
    const flip = new VetSangSim(new SafeStorage(null), 1);
    flip.level = 2; flip.prime(); flip.start();
    check('đảo kênh', follow(flip, VET_SANG[2]));
  });
});

describe('lời nhắc cạnh bàn tay', () => {
  const all: [string, string, Step<never>][] = [
    ...GAME_LIST.flatMap((g) => tourOf(g.slug).map((q): [string, string, Step<never>] => [g.slug, GAMES[g.slug].altButton ?? '', q])),
    ...[...Object.values(BA_GIONG), ...Object.values(VET_SANG)].flat().map((q): [string, string, Step<never>] => ['level', 'Chốt số', q as Step<never>]),
  ];
  it('ngắn, đọc kịp trong lúc chơi', () => {
    expect(all.filter(([, , q]) => q.say.length > 80).map(([s, , q]) => `${s}: ${q.say.length}`)).toEqual([]);
    expect(GAME_LIST.filter((g) => tourOf(g.slug).length > 4).map((g) => g.slug)).toEqual([]);
  });
  it('trên điện thoại không còn nhắc tới chuột hay phím', () => {
    expect(all.map(([s, alt, q]) => `${s}: ${forTouch(q.say, alt)}`).filter((q) => /chuột(?! đục)|phím|Space|con trỏ/i.test(q))).toEqual([]);
  });
});
