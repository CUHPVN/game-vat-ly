import { expect, it } from 'vitest';
import { PROFILES } from '../../src/games/profiles';
import { GAME_LIST } from '../../src/games/registry';
import { STAGES } from '../../src/hub/stages';
import { LESSONS } from '../../src/lessons';
import { BOTS } from '../bots.js';
import { CASES } from '../cases';

const files = new Set([...Object.keys(import.meta.glob('../../*.html', { query: '?url' })), ...Object.keys(import.meta.glob('../../public/{anh,xem-truoc}/*.{webp,jpg}', { query: '?url' }))].map((f) => f.split('/').pop()));

it('game nào cũng đủ bộ: bài học, hồ sơ ý tưởng, trang web, ảnh, người chơi giả', () => {
  for (const g of GAME_LIST) {
    const l = LESSONS[g.slug];
    const p = PROFILES[g.slug];
    expect(l, `${g.slug} thiếu bài học`).toBeDefined();
    expect(l.goals.length, g.slug).toBeGreaterThanOrEqual(2);
    expect(l.content.length, g.slug).toBeGreaterThanOrEqual(3);
    expect(l.lab.steps.length, g.slug).toBeGreaterThanOrEqual(3);
    expect(l.check.length, g.slug).toBeGreaterThanOrEqual(1);
    expect(p, `${g.slug} thiếu hồ sơ`).toBeDefined();
    expect(p.from.length, g.slug).toBeGreaterThanOrEqual(1);
    expect(p.only.length, g.slug).toBeGreaterThan(40);
    expect(g.how, g.slug).toHaveLength(3);
    expect(STAGES[g.stage - 1], g.slug).toBeDefined();
    expect(BOTS[g.slug], `${g.slug} thiếu bot`).toBeDefined();
    expect(CASES[g.slug], `${g.slug} thiếu ca kiểm thử`).toBeDefined();
    for (const f of [`${g.slug}.html`, `${g.slug}.webp`, `${g.slug}.jpg`]) expect(files.has(f), `thiếu ${f}`).toBe(true);
  }
  expect(new Set(GAME_LIST.map((g) => g.slug)).size).toBe(GAME_LIST.length);
});
