import { BIG_LIST } from '../big/list';
import type { SafeStorage } from '../core/storage';

/** Một lượt chơi: ván thường, một màn của chế độ dài, hoặc một level của game nhiều level. */
export interface Play {
  g: string;
  /** Lúc bắt đầu, dùng luôn làm mã của lượt chơi. */
  at: number;
  /** Số giây thật sự chơi, không tính lúc tạm dừng. */
  s: number;
  p: number;
  /** 1 là chơi tới hết ván, 0 là bỏ dở. */
  e: 0 | 1;
  /** Tên màn ở chế độ dài, hoặc số thứ tự level. */
  l?: string;
  st?: number;
  /** Ngày của ván, nếu chơi ván hôm nay. */
  d?: string;
}
/** Số cộng dồn của một game, không mất đi khi lượt chơi cũ bị dọn. */
export interface Stat { n: number; s: number; /** Số lượt vừa vào đã bỏ. */ q: number; last: number; /** Người chơi tự chấm: hay hoặc không hợp. */ v?: 1 | -1 }
export interface Book { plays: Play[]; by: Record<string, Stat> }

const KEY = 'rlc_history';
/** Giữ chừng này lượt gần nhất, khoảng 30 KB. */
export const KEEP = 400;
const HASTY = 25;

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const zero = (): Stat => ({ n: 0, s: 0, q: 0, last: 0 });

export function readBook(storage: SafeStorage): Book {
  const raw = storage.getJson<(Partial<Book> & { big?: 1 }) | null>(KEY, null);
  const plays = Array.isArray(raw?.plays) ? raw.plays.filter((p) => p && typeof p.g === 'string' && num(p.at) && num(p.s) && num(p.p)) : [];
  const by: Record<string, Stat> = {};
  for (const [g, s] of Object.entries(raw?.by ?? {})) if (s && num(s.n) && num(s.s) && num(s.q) && num(s.last)) by[g] = s;
  // Hai game nhiều level có trước khi được ghi vào đây: lấy lại số lượt và số phút từ tiến trình của chúng
  if (!raw?.big) for (const { slug } of BIG_LIST) {
    const e = bigSave(storage, slug);
    if (!by[slug] && e.runs) by[slug] = { n: e.runs, s: e.secs, q: 0, last: e.last };
  }
  return { plays, by };
}
/** `big` để biết lượt cũ của hai game nhiều level đã được tính vào rồi. */
const keep = (storage: SafeStorage, b: Book): void => { storage.setJson(KEY, { ...b, big: 1 }); };

/** Tiến trình của một game nhiều level. */
export function bigSave(storage: SafeStorage, slug: string): { runs: number; secs: number; last: number; stars: Record<string, number>; done: number; sum: number } {
  const e = storage.getJson<{ runs?: unknown; secs?: unknown; last?: unknown; stars?: Record<string, number> } | null>(`rlc_${slug}_ext`, null);
  const stars = e?.stars && typeof e.stars === 'object' ? e.stars : {};
  const got = Object.values(stars).filter((n) => num(n) && n > 0);
  return { runs: num(e?.runs) ? e.runs : 0, secs: num(e?.secs) ? e.secs : 0, last: num(e?.last) ? e.last : 0, stars, done: got.length, sum: got.reduce((a, n) => a + n, 0) };
}

const count = (b: Book, p: Play, sign: 1 | -1): void => {
  const s = (b.by[p.g] ??= zero());
  s.n += sign;
  s.s = Math.max(0, s.s + sign * p.s);
  if (!p.e && p.s < HASTY) s.q += sign;
  if (sign > 0) s.last = Math.max(s.last, p.at);
};

/** Ghi một lượt. Ghi lại cùng một lượt thì sửa số cũ, không đếm thành hai. */
export function write(storage: SafeStorage, p: Play): void {
  const b = readBook(storage);
  const i = b.plays.findIndex((q) => q.at === p.at && q.g === p.g);
  if (i >= 0) { count(b, b.plays[i], -1); b.plays[i] = p; } else b.plays.push(p);
  count(b, p, 1);
  b.plays = b.plays.slice(-KEEP);
  keep(storage, b);
}

export function vote(storage: SafeStorage, slug: string, v: 1 | -1 | 0): void {
  const b = readBook(storage);
  const s = (b.by[slug] ??= zero());
  if (v) s.v = v; else delete s.v;
  keep(storage, b);
}
export const wipe = (storage: SafeStorage): void => keep(storage, { plays: [], by: {} });

/** Theo dõi lượt đang chơi của một game. Đóng trang giữa chừng vẫn giữ được phần đã chơi. */
export class Recorder {
  private play: Play | null = null;
  /** Gọi mỗi khi vừa ghi. left là trang sắp đóng. */
  onWrite: (p: Play, left: boolean) => void = () => {};
  constructor(private readonly storage: SafeStorage, private readonly slug: string) {}

  open(stage = '', now = Date.now(), day = ''): void {
    this.play = { g: this.slug, at: now, s: 0, p: 0, e: 0, ...(stage ? { l: stage } : {}), ...(day ? { d: day } : {}) };
  }
  save(secs: number, score: number, left = false): void {
    // Vừa bấm vào đã thoát thì không đáng ghi
    if (!this.play || (secs < 3 && !this.play.e)) return;
    this.play.s = Math.round(secs);
    this.play.p = score;
    write(this.storage, this.play);
    this.onWrite({ ...this.play }, left);
  }
  close(secs: number, score: number, ended = false, stars = 0): void {
    if (!this.play) return;
    if (ended) this.play.e = 1;
    if (stars) this.play.st = stars;
    this.save(secs, score);
    this.play = null;
  }
}

/** Dãy số viết gọn: 1, 2, 3, 5 thành 1–3, 5. */
export function brief(list: readonly number[]): string {
  const out: [number, number][] = [];
  for (const n of [...new Set(list)].sort((a, b) => a - b)) { const z = out[out.length - 1]; if (z && z[1] === n - 1) z[1] = n; else out.push([n, n]); }
  return out.map(([a, b]) => (a === b ? `${a}` : b === a + 1 ? `${a}, ${b}` : `${a}–${b}`)).join(', ');
}
export const span = (secs: number): string => {
  const m = Math.floor(secs / 60);
  return secs < 60 ? `${Math.round(secs)} giây` : m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ ${m % 60} phút`;
};
const midnight = (t: number): number => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
export const daysAgo = (t: number, now = Date.now()): number => Math.round((midnight(now) - midnight(t)) / 86_400_000);
export const ago = (t: number, now = Date.now()): string => {
  const d = daysAgo(t, now);
  return d <= 0 ? 'hôm nay' : d === 1 ? 'hôm qua' : d < 7 ? `${d} ngày trước` : new Date(t).toLocaleDateString('vi-VN');
};

/** Gói mọi thứ đã lưu thành một tệp chữ, để mang sang máy khác. */
export const pack = (data: Record<string, string>, now = new Date()): string => JSON.stringify({ app: 'phong-choi-rlc', at: now.toISOString(), data });
/** Mở tệp đã lưu. Tệp lạ hoặc bị sửa thì trả về null. */
export function unpack(text: string): { at: Date; data: Record<string, string>; plays: number } | null {
  try {
    const f = JSON.parse(text) as { app?: unknown; at?: unknown; data?: unknown };
    if (f?.app !== 'phong-choi-rlc' || typeof f.data !== 'object' || !f.data) return null;
    const list = Object.entries(f.data);
    // Dữ liệu thật không bao giờ có dấu < hay dấu \ nên gặp là từ chối cả tệp
    if (!list.length || !list.every(([k, v]) => /^rlc_[a-z0-9_-]{1,60}$/.test(k) && typeof v === 'string' && !/[<\\]/.test(v))) return null;
    const data = Object.fromEntries(list) as Record<string, string>;
    const by = Object.values((JSON.parse(data[KEY] ?? '{}') as Partial<Book>).by ?? {});
    const at = new Date(String(f.at));
    return Number.isNaN(at.getTime()) ? null : { at, data, plays: by.reduce((a, s) => a + (num(s.n) ? s.n : 0), 0) };
  } catch {
    return null;
  }
}
