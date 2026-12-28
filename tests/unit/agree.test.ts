import { expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import type { Campaign } from '../../src/core/campaign';
import { GAME_LIST, GAMES } from '../../src/games/registry';
import { PROFILES } from '../../src/games/profiles';
import { LESSONS } from '../../src/lessons';
import { BIG_LIST } from '../../src/big/list';
import { LEVELS as BA_GIONG } from '../../src/big/ba-giong/levels';
import { LEVELS as VET_SANG } from '../../src/big/vet-sang/levels';
import { LONG, SHORT } from '../../src/longmode/data';
import { BETS } from '../../src/market/data';
import { SENT } from '../../src/net/told';
import { PAGES, SITE } from '../../src/shell/bar';
import { forTouch } from '../../src/shell/words';
import { GUIDES, wordsOf } from './guides';
import { BayNhieuSim } from '../../src/games/bay-nhieu/sim';
import { VienChinh } from '../../src/games/bay-nhieu/campaign';
import { ChayTauSim } from '../../src/games/chay-tau/sim';
import { SaBan } from '../../src/games/chay-tau/campaign';
import { TowerSim } from '../../src/games/dau-bai-ohm/tower';
import { LeoThap } from '../../src/games/dau-bai-ohm/campaign';
import { DayChuyenSim } from '../../src/games/day-chuyen/sim';
import { NhaMay } from '../../src/games/day-chuyen/campaign';
import { GiuNhipSim } from '../../src/games/giu-nhip/sim';
import { DieuDo } from '../../src/games/giu-nhip/campaign';
import { GonSim } from '../../src/games/gon-culong/sim';
import { GiaiGon } from '../../src/games/gon-culong/campaign';
import { SanDienSim } from '../../src/games/san-dien/sim';
import { SoTayThuKho } from '../../src/games/san-dien/campaign';
import { XepMachSim } from '../../src/games/xep-mach/sim';
import { BanTho } from '../../src/games/xep-mach/campaign';

/** Các chỗ khác nhau của trang nói về cùng một thứ thì phải nói giống nhau. */
const html = Object.fromEntries(Object.entries(import.meta.glob<string>('../../*.html', { query: '?raw', import: 'default', eager: true })).map(([k, v]) => [k.slice(6, -5), v]));
const src = import.meta.glob<string>('../../src/**/*.ts', { query: '?raw', import: 'default', eager: true });
const docs = import.meta.glob<string>(['../../README.md', '../../docs/*.md'], { query: '?raw', import: 'default', eager: true });
const title = (f: string): string => /<title>([^<]*)/.exec(html[f] ?? '')?.[1] ?? '';
const about = (f: string): string => /name="description" content="([^"]*)/.exec(html[f] ?? '')?.[1] ?? '';

it('tên trang trên thanh, ở thẻ title và ở tiêu đề lớn là một', () => {
  const home: Record<string, string> = { 'huong-dan': 'guide', 'bai-hoc': 'lessons', 'xep-hang': 'board', 'lich-su': 'history', 'mo-rong': 'longmode', 'thi-truong': 'market' };
  for (const [f, name] of Object.entries(PAGES)) {
    expect(title(f), f).toBe(`${name} – ${SITE}`);
    const main = src[`../../src/${home[f]}/main.ts`];
    expect(main, f).toContain(`<h1>\${PAGES['${f}']}</h1>`);
    expect(main, f).toContain(`, '${f}');`);
  }
  expect(title('index')).toBe(SITE);
  for (const [k, s] of Object.entries(src)) if (!k.endsWith('/bar.ts')) expect(s, k).not.toMatch(/class="home"|id="nen"/);
});
it('trang của mỗi game mang đúng tên và lời giới thiệu trong registry', () => {
  for (const g of GAME_LIST) { expect(title(g.slug)).toBe(`${g.title} – ${SITE}`); expect(about(g.slug), g.slug).toBe(g.tagline); }
});
it('số game nói ra ở đâu cũng đúng', () => {
  expect(about('index')).toContain(`${GAME_LIST.length} game`);
  expect(about('bai-hoc')).toContain(`${GAME_LIST.length} bài`);
  expect(about('huong-dan')).toContain(`${GAME_LIST.length} game và hai game nhiều level`);
  expect(docs['../../README.md']).toContain(`${GAME_LIST.length} game`);
  expect(about('mo-rong')).toMatch(Object.keys(LONG).length === 8 ? /^Tám game/ : /^$/);
});
it('máy chủ nhận đúng số level mà hai game nhiều level có', () => {
  expect(Object.fromEntries(BIG_LIST.map((g) => [g.slug, g.levels]))).toEqual({ 'ba-giong': BA_GIONG.length, 'vet-sang': VET_SANG.length });
});
it('tên nguồn bài chỉ có bốn kiểu viết', () => {
  const bad = GAME_LIST.filter((g) => !/^(KHTN [6-9]|Vật lí 1[0-2]|Chuyên đề Vật lí 12|Tài liệu thực hành), Bài \d+/.test(g.lesson) || /(?<!Tài liệu thực hành, |Vật lí 1[0-2], |KHTN \d, |Chuyên đề Vật lí 12, )Tài liệu Bài|VL1[0-2]/.test(`${g.lesson} ${g.lessonRef}`) || /Chuyên đề Vật lí 12|^Bài /.test(g.lessonRef.replace(/đọc thêm .*/, '')));
  expect(bad.map((g) => `${g.lesson} (${g.lessonRef})`)).toEqual([]);
});
it('một thứ chỉ có một cách gọi', () => {
  const no = /véctơ|(?<![a-zà-ỹ])elip(?![a-zà-ỹ])|giông|mômen|(?<![a-zà-ỹ])(?:lý|kỷ|kỹ|mỹ|tỷ)(?![a-zà-ỹ])|ván của ngày|danh sách game|lấy ý tưởng từ|điểm khác biệt|tài liệu bài 4|trong bài 4/i;
  const bad = [...Object.entries(src), ...Object.entries(docs)].flatMap(([k, s]) => s.split('\n').flatMap((l, i) => (no.test(l) ? [`${k.slice(6)}:${i + 1} ${no.exec(l)?.[0]}`] : [])));
  expect(bad).toEqual([]);
  // Trong game, thứ hút đẩy quả bóng là cọc, thứ hút đẩy phi thuyền là ray
  const all = (s: string): string => [GAMES[s].tagline, ...GAMES[s].how, PROFILES[s].only, LESSONS[s].inGame].join(' ');
  expect(all('gon-culong')).not.toMatch(/cột/); expect(all('dao-cuc')).not.toMatch(/cọc|cột/);
});
it('lời xin phép và trang nói rõ kể cùng một danh sách', () => {
  expect(new Set(SENT).size).toBe(SENT.length);
  for (const f of ['net/ask', 'history/main']) expect(src[`../../src/${f}.ts`], f).toContain("${SENT.join(', ')}");
});
it('con số của tám chế độ dài khớp với luật trong game', () => {
  const st = (): SafeStorage => new SafeStorage(null);
  const make: Record<string, () => Campaign> = {
    'dau-bai-ohm': () => new LeoThap(new TowerSim(GAMES['dau-bai-ohm'], st()), st()), 'bay-nhieu': () => new VienChinh(new BayNhieuSim(GAMES['bay-nhieu'], st()), st()),
    'giu-nhip': () => new DieuDo(new GiuNhipSim(GAMES['giu-nhip'], st()), st()), 'day-chuyen': () => new NhaMay(new DayChuyenSim(GAMES['day-chuyen'], st()), st()),
    'chay-tau': () => new SaBan(new ChayTauSim(GAMES['chay-tau'], st()), st()), 'gon-culong': () => new GiaiGon(new GonSim(GAMES['gon-culong'], st()), st()),
    'san-dien': () => new SoTayThuKho(new SanDienSim(GAMES['san-dien'], st()), st()), 'xep-mach': () => new BanTho(new XepMachSim(GAMES['xep-mach'], st()), st()),
  };
  expect(Object.keys(make).sort()).toEqual(Object.keys(LONG).sort());
  for (const [slug, l] of Object.entries(LONG)) {
    const c = make[slug]();
    expect(GUIDES[slug].longHud?.map((x) => x[0]), slug).toEqual(c.hud?.map((x) => x.label));
    const n = [...l.size.matchAll(/\d+/g)].map((m) => Number(m[0]));
    const groups = new Set(c.stages.map((s) => s.group)).size;
    if (slug === 'bay-nhieu') { expect(n[0] * n[1], slug).toBe(c.stages.length); expect(c.upgrades.length, slug).toBe(n[2]); }
    else expect(n[0], slug).toBe(c.stages.length);
    if (slug === 'giu-nhip' || slug === 'day-chuyen') expect(n[1], slug).toBe(c.upgrades.length);
    if (slug === 'day-chuyen') expect(n[2]).toBe(c.upgrades.reduce((a, u) => a + u.max, 0));
    if (l.dir === 'puzzle' && /chương|sân/.test(l.size)) expect(n[1], slug).toBe(groups);
    if (/sao/.test(l.size) && slug === 'gon-culong') expect(n[2]).toBe(c.stages.length * 3);
  }
});
it('phần nên làm tiếp không quên chế độ dài đã có', () => {
  for (const b of BETS) if (LONG[b.slug]) expect(b.why, b.slug).toContain(LONG[b.slug].title);
  expect(SHORT.flatMap((s) => s.slugs).filter((s) => LONG[s])).toEqual([]);
});
it('trên màn cảm ứng không lời nào nhắc tới chuột hay phím', () => {
  const animal = ['ran-dong', 'vo-dap', 'bap-benh', 'dau-bai-ohm'];
  const bad: string[] = [];
  const see = (where: string, s: string, button?: string): void => {
    const t = forTouch(s, button);
    if (/[Pp]hím|Space|con trỏ|@|<kbd>[A-Z←→↑↓\d]<\/kbd>|(?:rê|giữ|bấm|nhả|thả|di|hướng)(?:<\/kbd>)? chuột/i.test(t) || (/chuột/i.test(t) && !animal.some((a) => where.includes(a)))) bad.push(`${where}: ${t}`);
    if (/<kbd><\/kbd>| {2}|^\s*$| [.,]/.test(t)) bad.push(`${where} hở: "${t}"`);
  };
  for (const g of GAME_LIST) for (const h of g.how) see(g.slug, h, g.altButton);
  for (const [slug, g] of Object.entries(GUIDES)) for (const h of wordsOf(g)) see(`hướng dẫn ${slug}`, h, GAMES[slug]?.altButton ?? 'Nút');
  for (const [k, s] of Object.entries(src)) if (/games\/.*\/(view|sim|campaign|tower)\.ts$/.test(k)) for (const m of s.matchAll(/'([^'`\n]*(?:[Cc]huột|con trỏ|[Pp]hím )[^'\n]*)'/g)) if (forTouch(m[1])) see(k, m[1], 'Nút');
  expect(bad).toEqual([]);
  // Máy tính thì giữ nguyên lời gốc
  expect(forTouch('`Kéo` khối từ khay bên phải')).toBe('`Kéo` khối từ khay bên phải');
});
