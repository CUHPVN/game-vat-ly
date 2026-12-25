import { expect, it } from 'vitest';
import { GAME_LIST } from '../../src/games/registry';
import { GUIDES, LONG, REFS, SHORT } from '../../src/longmode/data';

const files = import.meta.glob<string>('../../src/games/*/{campaign,main}.ts', { query: '?raw', import: 'default', eager: true });
const read = (slug: string, f: string): string => files[`../../src/games/${slug}/${f}.ts`] ?? '';

it('mỗi game nằm đúng một chỗ trong bảng phân hướng', () => {
  const all = [...Object.keys(LONG), ...Object.values(GUIDES).flatMap((g) => g.next.map(([s]) => s)), ...SHORT.flatMap((q) => q.slugs)];
  const names = GAME_LIST.map((g) => g.slug);
  expect(names.filter((s) => !all.includes(s)), 'còn thiếu').toEqual([]);
  expect(all.filter((s) => !names.includes(s)), 'không có game này').toEqual([]);
  expect(all.filter((s, i) => all.indexOf(s) !== i), 'bị lặp').toEqual([]);
});
it('game ghi là có chế độ dài thì có thật, và đúng hướng, đúng tên', () => {
  for (const [slug, l] of Object.entries(LONG)) {
    const src = read(slug, 'campaign');
    expect(src, slug).toContain(`readonly dir = '${l.dir}'`);
    expect(src, slug).toContain(`readonly title = '${l.title}'`);
    expect(read(slug, 'main'), slug).toContain("from './campaign'");
  }
});
it('hướng nào cũng có phân tích, cách giữ chân và nguồn có liên kết', () => {
  for (const g of Object.values(GUIDES)) { expect(g.tactics.length).toBeGreaterThanOrEqual(4); expect(g.want && g.quit && g.avoid).toBeTruthy(); }
  for (const r of REFS.flatMap((f) => f.rows)) expect(r.url).toMatch(/^https:\/\//);
});
