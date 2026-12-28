import { expect, it } from 'vitest';
import { GAME_LIST } from '../../src/games/registry';
import { BIG_LIST } from '../../src/big/list';
import { META as BA_GIONG } from '../../src/big/ba-giong/meta';
import { META as VET_SANG } from '../../src/big/vet-sang/meta';
import { LONG } from '../../src/longmode/long';
import { guideHtml, kbd } from '../../src/guide/render';
import { forTouch } from '../../src/shell/words';
import { GUIDES, wordsOf } from './guides';

const src = import.meta.glob<string>('../../src/{games,big}/*/*.ts', { query: '?raw', import: 'default', eager: true });
/** Mã luật chơi của một game: mọi tệp trừ phần vẽ, phần chữ và chế độ dài. */
const rules = (slug: string): string => Object.entries(src).filter(([k]) => k.split('/').at(-2) === slug && !/(?:guide|view|campaign|main|levels|meta)\.ts$/.test(k)).map(([, s]) => s).join('\n');

it('game nào cũng có hướng dẫn đủ phần', () => {
  expect(Object.keys(GUIDES).sort()).toEqual([...GAME_LIST, ...BIG_LIST].map((g) => g.slug).sort());
  for (const [slug, g] of Object.entries(GUIDES)) {
    expect(g.goal.length, slug).toBeGreaterThan(40);
    expect(g.things.length, slug).toBeGreaterThanOrEqual(3);
    expect(g.score.length, slug).toBeGreaterThanOrEqual(2);
    expect(g.tips.length, slug).toBeGreaterThanOrEqual(2);
    // Trang Hướng dẫn nhớ lời đã đổi theo từng câu, nên lời đổi ra không được phụ thuộc tên nút của game
    for (const s of wordsOf(g)) { expect(s.trim(), `${slug}: câu rỗng`).toBe(s || 'x'); expect(forTouch(s, 'Một'), slug).toBe(forTouch(s, 'Hai')); }
    expect(!!g.long && !!g.longHud, slug).toBe(!!LONG[slug]);
  }
});
it('mỗi con số trên thanh đều được giải nghĩa', () => {
  for (const g of [...GAME_LIST, BA_GIONG, VET_SANG]) expect(Object.keys(GUIDES[g.slug].hud), g.slug).toEqual(g.hud.map((h) => h.key));
});
/** Chỗ cố ý khác nhau: Space ở đây chỉ là bấm tại con trỏ, E là chuột phải hoặc chỉ dùng trong chế độ dài, số là chọn thẻ do khung trang lo. */
const KNOWN: Record<string, string[]> = {
  Space: ['cap-quang', 'chem-mau', 'chim-chum', 'san-sam', 'trom-lissajous'],
  E: ['chay-tau', 'dau-bai-ohm', 'khu-pho', 'xep-mach'],
  số: ['bay-nhieu', 'doi-nang-luong'],
};
it('phím trong hướng dẫn đúng với phím mà luật chơi đọc', () => {
  const bad: string[] = [];
  for (const [slug, g] of Object.entries(GUIDES)) {
    const keys = g.keys.map((k) => k[2] ?? '').join(' | ');
    const code = rules(slug);
    const say = (what: string, told: boolean, used: boolean): void => { if ((told !== used) !== !!KNOWN[what]?.includes(slug)) bad.push(`${slug}: ${what} ${told ? 'có ghi mà game không đọc' : 'game có đọc mà không ghi'} (${keys})`); };
    say('Space', /Space/.test(keys), /\bbtn(?:Down|Pressed|Released)|'Space'/.test(code));
    say('E', /(?<!\p{L})E(?!\p{L})/u.test(keys), /\balt(?:Down|Pressed)/.test(code));
    say('mũi tên hoặc WASD', /[←→↑↓]|mũi tên/.test(keys), /\bmove[XY]\b|'Arrow/.test(code));
    say('WASD', /(?<!\p{L})[WASD](?!\p{L})/u.test(keys), /\bmove[XY]\b|Key[WASD]/.test(code));
    say('số', /\d/.test(keys), /Digit/.test(code));
  }
  expect(bad).toEqual([]);
});
it('nút phụ trên màn hình được gọi đúng tên', () => {
  for (const g of GAME_LIST) if (g.altButton) expect(GUIDES[g.slug].keys.map((k) => k[1]).join(' '), g.slug).toContain(g.altButton.replace(/!$/, ''));
});
it('bảng hướng dẫn đóng khung tên phím, không đụng vào chữ thường', () => {
  expect(kbd('← → hoặc A D')).toBe('<kbd>←</kbd> <kbd>→</kbd> hoặc <kbd>A</kbd> <kbd>D</kbd>');
  expect(kbd('Gõ nhanh Space, 1 tới 9')).toBe('Gõ nhanh <kbd>Space</kbd>, <kbd>1</kbd> tới <kbd>9</kbd>');
  const html = guideHtml({ guide: GUIDES['giu-nhip'], hud: GAME_LIST[0].hud, goals: ['Huy chương'], inGame: true });
  for (const h of ['Điều khiển', 'Trong game có gì', 'Các con số ở trên cùng', 'Tính điểm', 'Mẹo', 'Chế độ dài']) expect(html).toContain(`>${h}</h3>`);
  expect(html).toContain('<kbd>Esc</kbd> hoặc <kbd>P</kbd>');
});
