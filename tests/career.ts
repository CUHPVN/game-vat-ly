import type { Campaign } from '../src/core/campaign';
import type { Sim } from '../src/core/sim';
import { humanPlay, type Skill } from './human';

export interface Step { at: number; stage: string; stars: number; money: number }
export interface Career { secs: number; runs: number; steps: Step[]; first: Record<string, number>; done: boolean; dry: number }

/**
 * Một người chơi giả đi hết chế độ dài: chơi màn được gợi ý, có tiền thì mua món rẻ nhất, tới khi xong hoặc hết giờ.
 * Thời gian tính cả lúc xem kết quả (6 giây một ván) và lúc chọn đồ (3 giây một món).
 */
export function career<S extends Sim>(c: Campaign<S>, skill: Skill, hours: number, opt: { cap?: number; overhead?: number; stop?: (c: Campaign<S>) => boolean; play?: (s: S, seed: number) => void } = {}): Career {
  const out: Career = { secs: 0, runs: 0, steps: [], first: {}, done: false, dry: 0 };
  let since = 0;
  while (out.secs < hours * 3600) {
    const st = c.next();
    c.sim.seed = 1000 + out.runs * 17;
    c.play(st);
    if (opt.play) opt.play(c.sim, c.sim.seed); else humanPlay(c.sim, c.sim.meta.slug, skill, opt.cap ?? 400, c.sim.seed);
    const secs = c.sim.t + (opt.overhead ?? 6);
    const p = c.settle(c.sim.phase !== 'over');
    out.runs += 1;
    out.secs += secs;
    since += secs;
    if (p.stars && out.first[st.id] === undefined) { out.first[st.id] = Math.round(out.secs / 60); since = 0; }
    for (;;) {
      const u = c.upgrades.filter((q) => c.canBuy(q)).sort((a, b) => c.price(a) - c.price(b))[0];
      if (!u) break;
      c.buy(u);
      out.secs += 3;
      since = 0;
    }
    // Khoảng dài nhất không mua được gì và không mở được gì
    out.dry = Math.max(out.dry, since);
    out.steps.push({ at: Math.round(out.secs), stage: st.id, stars: p.stars, money: p.money });
    if (opt.stop ? opt.stop(c) : c.done) { out.done = true; break; }
  }
  return out;
}
