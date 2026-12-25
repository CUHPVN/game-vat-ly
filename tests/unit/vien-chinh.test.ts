import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { VienChinh } from '../../src/games/bay-nhieu/campaign';
import { PRICE } from '../../src/games/bay-nhieu/prices';
import { BayNhieuSim, EVO, GEAR } from '../../src/games/bay-nhieu/sim';
import { BOTS } from '../bots.js';
import { career } from '../career';
import { humanPlay, SKILLS } from '../human';
import { make, run } from '../play';

const start = (up: Record<string, number> = {}): VienChinh => { const c = new VienChinh(make('bay-nhieu', BayNhieuSim), new SafeStorage(null)); Object.assign(c.save.up, up); return c; };
const FULL = Object.fromEntries(start().upgrades.map((u) => [u.id, u.max]));

describe('Viễn chinh bo mạch', () => {
  it('ván thường không đổi: cùng mầm thì cùng kết quả dù đã từng đi viễn chinh', () => {
    const c = start(); c.play(c.stages[0]); c.leave();
    const a = c.sim; a.seed = 5; a.start(); const b = make('bay-nhieu', BayNhieuSim, 5);
    for (const s of [a, b]) run(s, (q, t) => BOTS['bay-nhieu'].think(q, t, {}), (q) => BOTS['bay-nhieu'].choose(q), 60);
    expect(a.debug()).toEqual(b.debug());
    expect(a.trip).toBeNull();
    expect(Object.values(a.evo)).toHaveLength(0);
  });
  it('gục vẫn mang mạt đồng về, về đích được thêm', () => {
    const c = start(); c.play(c.stages[0]);
    humanPlay(c.sim, 'bay-nhieu', SKILLS[0], 40, 2);
    c.sim.hp = 0.1;
    humanPlay(c.sim, 'bay-nhieu', SKILLS[0], 300, 2);
    const p = c.settle();
    expect(p.money).toBeGreaterThan(20);
    expect(p.stars).toBe(0);
    expect(c.save.money).toBe(p.money);
  });
  it('xưởng có tác dụng thật: cùng một bo, đủ đồ trụ lâu hơn hẳn', () => {
    const live = (up: Record<string, number>): number => [1, 2, 3].reduce((a, i) => { const c = start(up); c.sim.seed = i * 7; c.play(c.stages[6]); humanPlay(c.sim, 'bay-nhieu', SKILLS[0], 300, i); return a + c.sim.t; }, 0);
    expect(live(FULL)).toBeGreaterThan(live({}) * 1.4);
  });
  it('ghép mạch chỉ hiện khi đủ điều kiện, và mạnh lên thật', () => {
    for (const e of Object.values(EVO)) { expect(GEAR[e.from]).toBeDefined(); expect(e.at).toBeLessThanOrEqual(GEAR[e.with].max); }
    const c = start(FULL); c.play(c.stages[0]); const s = c.sim; if (s.choice) s.choose(0);
    s.gear.R = 6; s.gear.diot = 2; const was = s.aura; s.xp = 9999;
    run(s, () => ({}), (q) => { const i = q.choice!.options.findIndex((o) => o.title.startsWith('GHÉP')); return i < 0 ? 0 : i; }, 2);
    expect(s.evo.evR).toBe(true);
    expect(s.aura).toBeCloseTo(was * 1.35);
  });
  it('pin dự phòng cho bật dậy đúng số lần', () => {
    const c = start({ hoi: 1, mau: 1, song: 2 }); c.play(c.stages[0]);
    expect(c.sim.lives).toBe(2);
    for (let i = 0; i < 2; i++) { c.sim.hp = 0.01; humanPlay(c.sim, 'bay-nhieu', SKILLS[0], 60, i + 3); if (c.sim.phase === 'over') break; c.sim.hp = Math.min(c.sim.hp, 1); }
    expect(c.sim.lives).toBeLessThan(2);
  });
  it('mọi bo đều có lối mở, giá trong xưởng chỉ tăng', () => {
    const c = start();
    for (const u of c.upgrades) { expect(PRICE[u.id], u.id).toHaveLength(u.max); PRICE[u.id].forEach((v, i) => { if (i) expect(v).toBeGreaterThan(PRICE[u.id][i - 1]); }); }
    for (const s of c.stages) c.save.stars[s.id] = 1;
    expect(c.stages.every((s) => c.open(s))).toBe(true);
  });
  it('tay chơi mới: nửa giờ đầu qua được bo đầu, chuyến nào cũng mua được đồ', () => {
    const c = start(); const r = career(c, SKILLS[0], 0.5, { overhead: 10 });
    expect(r.first.a1).toBeDefined();
    expect(r.dry).toBeLessThan(420);
  });
});
