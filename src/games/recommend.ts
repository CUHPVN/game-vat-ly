import { BIG_LIST } from '../big/list';
import type { SafeStorage } from '../core/storage';
import { LONG } from '../longmode/long';
import { ago, type Book, readBook, type Stat } from './history';
import { KIND } from './kind';
import { PROFILES, SEGMENTS, type Segment } from './profiles';
import { dayOf, MEDAL_NAMES, medalAt, medalsOf } from './progress';
import { GAME_LIST, GAMES } from './registry';

/** Game nên thử trước, chọn tay, mỗi kiểu chơi hai ba game. Chưa có số liệu người chơi thật để xếp hạng. */
export const TOP: readonly string[] = ['canh-cut', 'sung-giat', 'thap-banh', 'gon-culong', 'chay-tau', 'day-chuyen', 'dau-bai-ohm', 'bay-nhieu', 'giu-nhip', 'bep-dien', 'tau-luon', 'doi-dan-duong'];
const SEGS = Object.keys(SEGMENTS) as Segment[];
const segOf = (s: string): Segment => PROFILES[s].seg;

export interface Tip { slug: string; tag: string; why: string; href: string }
interface Ext { runs: number; last: number; cleared: number }
/** Mọi thứ đã biết về người chơi này, đọc từ trình duyệt của chính họ. */
export interface Taste { book: Book; best: Record<string, number>; ext: Record<string, Ext>; now: number }

export function tasteOf(storage: SafeStorage, now = Date.now()): Taste {
  const best: Record<string, number> = {};
  for (const g of GAME_LIST) { const b = storage.getNumber(`rlc_${g.slug}_best`, 0); if (b > 0) best[g.slug] = b; }
  const ext: Record<string, Ext> = {};
  for (const s of Object.keys(LONG)) {
    const e = storage.getJson<{ runs?: number; last?: number; stars?: Record<string, number> } | null>(`rlc_${s}_ext`, null);
    if (e?.runs) ext[s] = { runs: e.runs, last: e.last ?? 0, cleared: Object.values(e.stars ?? {}).filter((n) => n > 0).length };
  }
  return { book: readBook(storage), best, ext, now };
}

/** Đã chơi chưa. Kỉ lục có từ trước khi có lịch sử cũng tính. */
export const played = (t: Taste, slug: string): boolean => (t.book.by[slug]?.n ?? 0) > 0 || !!t.best[slug] || !!t.ext[slug];

/** Thích tới đâu, từ −2 tới 2. Tự chấm thì theo điểm chấm, không thì đoán từ số lượt, số phút và những lần vừa vào đã bỏ. */
export function liking(t: Taste, slug: string): number {
  const s: Stat | undefined = t.book.by[slug];
  if (s?.v) return s.v * 2;
  if (!played(t, slug)) return 0;
  if (!s?.n) return 0.35 + medalAt(slug, t.best[slug] ?? 0) * 0.1;
  const v = Math.min(1, Math.log2(1 + s.n) / 4) + Math.min(0.8, s.s / 900) + medalAt(slug, t.best[slug] ?? 0) * 0.1 - (0.7 * s.q) / s.n - (s.q && s.s < 40 ? 0.4 : 0);
  // Sở thích cũ nhạt dần, còn một nửa sức nặng
  return v > 0 ? v * (0.5 + 0.5 * 2 ** (-Math.max(0, t.now - s.last) / (21 * 86_400_000))) : v;
}

/** Hai game giống nhau tới đâu, từ 0 tới 1. */
export function alike(a: string, b: string): number {
  const from = new Set(PROFILES[a].from.map(([n]) => n));
  return (segOf(a) === segOf(b) ? 0.35 : 0) + (KIND[a] === KIND[b] ? 0.35 : 0) + (PROFILES[b].from.some(([n]) => from.has(n)) ? 0.2 : 0) + (Math.abs(GAMES[a].stage - GAMES[b].stage) <= 1 ? 0.1 : 0);
}

const shake = (s: string): number => ([...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 997) / 997;

export interface Rank { slug: string; score: number; /** Game đã chơi khiến nó được gợi ý. */ by: string | null }
/** Xếp hạng game chưa chơi. Chơi hết rồi thì xếp game ít chơi nhất. Game bị chê thì không gợi ý lại. */
export function rank(t: Taste, near?: string): Rank[] {
  const known = GAME_LIST.map((g) => g.slug).filter((s) => played(t, s) || t.book.by[s]?.v).map((s) => ({ s, v: liking(t, s) + (s === near ? 0.8 : 0) })).filter((k) => k.v);
  const ok = GAME_LIST.map((g) => g.slug).filter((s) => s !== near && t.book.by[s]?.v !== -1);
  const fresh = ok.filter((s) => !played(t, s));
  const pool = fresh.length ? fresh : [...ok].sort((a, b) => (t.book.by[a]?.n ?? 0) - (t.book.by[b]?.n ?? 0)).slice(0, 12);
  const day = dayOf(new Date(t.now));
  return pool.map((slug) => {
    let sum = 0; let top = 0; let by: string | null = null;
    for (const k of known) {
      if (k.s === slug) continue;
      const w = k.v * alike(k.s, slug);
      sum += w;
      if (w > top && alike(k.s, slug) >= 0.35) { top = w; by = k.s; }
    }
    // Mỗi ngày xáo nhẹ một chút để danh sách không đứng yên
    return { slug, by, score: sum / Math.sqrt(1 + known.length) + (TOP.includes(slug) ? 0.22 : 0) + shake(slug + day) * 0.12 };
  }).sort((a, b) => b.score - a.score);
}

/** tu=g để biết ván này đến từ gợi ý. */
const go = (slug: string): string => `./${slug}.html?tu=g`;
const because = (t: Taste, r: Rank): Tip => {
  const g = r.by;
  if (!g) return { slug: r.slug, tag: SEGMENTS[segOf(r.slug)].name, why: GAMES[r.slug].tagline, href: go(r.slug) };
  return { slug: r.slug, tag: 'Hợp với bạn', why: `Cùng kiểu với ${GAMES[g].title}, game bạn ${t.book.by[g]?.v === 1 ? 'thấy hay' : 'đã chơi'}`, href: go(r.slug) };
};

/** Các gợi ý cho trang chủ: chơi tiếp, hợp gu, sắp có huy chương, có chế độ dài, và luôn chừa một chỗ cho kiểu chơi lạ. */
export function tips(storage: SafeStorage, { n = 4, skip = [] as readonly string[], now = Date.now() } = {}): Tip[] {
  const t = tasteOf(storage, now);
  const bad = (s: string): boolean => t.book.by[s]?.v === -1;
  const ranked = rank(t).filter((r) => !skip.includes(r.slug));
  const tried = GAME_LIST.some((g) => played(t, g.slug));
  if (!tried) {
    // Người mới: mỗi game một kiểu chơi
    const segs = SEGS.map((s) => ranked.find((r) => segOf(r.slug) === s && TOP.includes(r.slug)) ?? ranked.find((r) => segOf(r.slug) === s)).filter((r): r is Rank => !!r);
    return segs.sort((a, b) => b.score - a.score).slice(0, n).map((r) => because(t, r));
  }
  const out: Tip[] = [];
  const add = (x: Tip | null | undefined): void => { if (x && !out.some((o) => o.slug === x.slug)) out.push(x); };

  const [cont] = Object.entries(t.ext).filter(([s]) => !bad(s)).sort((a, b) => b[1].last - a[1].last);
  if (cont) add({ slug: cont[0], tag: 'Chơi tiếp', why: `${LONG[cont[0]].title}: đã qua ${cont[1].cleared} màn, chơi lần cuối ${ago(cont[1].last, now)}`, href: `${go(cont[0])}#dai` });

  const fits = ranked.filter((r) => r.by);
  if (fits[0]) add(because(t, fits[0]));

  const close = GAME_LIST.map((g) => { const b = t.best[g.slug] ?? 0; const m = medalAt(g.slug, b); return { g, m, left: medalsOf(g.slug)[m] - b, r: m < 3 ? b / medalsOf(g.slug)[m] : 0 }; })
    .filter((q) => q.r >= 0.6 && !bad(q.g.slug) && !skip.includes(q.g.slug)).sort((a, b) => b.r - a.r)[0];
  if (close) add({ slug: close.g.slug, tag: 'Sắp có huy chương', why: `Còn ${close.left.toLocaleString('vi-VN')} ${close.g.scoreUnit ?? 'điểm'} nữa là ${MEDAL_NAMES[close.m].toLowerCase()}`, href: go(close.g.slug) });

  const deep = Object.keys(LONG).filter((s) => !t.ext[s] && liking(t, s) >= 0.4).sort((a, b) => liking(t, b) - liking(t, a))[0];
  if (deep) add({ slug: deep, tag: 'Chế độ dài', why: `Bạn đã quen game này. Thử ${LONG[deep].title}, chơi được ${LONG[deep].hours.includes('giờ') ? 'vài giờ' : 'lâu hơn'}`, href: `${go(deep)}#dai` });

  // Chỗ cuối cho kiểu chơi còn lạ, để gợi ý không quanh quẩn mãi một kiểu
  const time = (s: Segment): number => GAME_LIST.filter((g) => segOf(g.slug) === s).reduce((a, g) => a + (t.book.by[g.slug]?.s ?? (played(t, g.slug) ? 60 : 0)), 0) + BIG_LIST.filter((g) => g.seg === s).reduce((a, g) => a + (t.book.by[g.slug]?.s ?? 0), 0);
  const odd = [...SEGS].filter((s) => !out.some((o) => segOf(o.slug) === s)).sort((a, b) => time(a) - time(b))[0];
  const probe = odd && (ranked.find((r) => segOf(r.slug) === odd && TOP.includes(r.slug)) ?? ranked.find((r) => segOf(r.slug) === odd));
  const picks = out.slice(0, n - (probe ? 1 : 0));
  for (const r of ranked) { if (picks.length >= n - (probe ? 1 : 0)) break; if (r.slug !== (probe ? probe.slug : '') && !picks.some((o) => o.slug === r.slug)) picks.push(because(t, r)); }
  if (probe) picks.push({ slug: probe.slug, tag: 'Đổi gió', why: `${time(odd) ? 'Kiểu bạn ít chơi' : 'Kiểu bạn chưa chơi'}: ${SEGMENTS[odd].name}`, href: go(probe.slug) });
  return picks;
}

/** Gợi ý một game ngay sau khi vừa xong một game khác. */
export function nextUp(storage: SafeStorage, slug: string, now = Date.now()): Tip {
  const t = tasteOf(storage, now);
  const [r] = rank(t, slug);
  const same = t.book.by[slug]?.v !== -1 && alike(slug, r.slug) >= 0.35;
  return { slug: r.slug, tag: same ? 'cùng kiểu với game này' : `đổi sang ${SEGMENTS[segOf(r.slug)].name.toLowerCase()}`, why: GAMES[r.slug].tagline, href: go(r.slug) };
}
