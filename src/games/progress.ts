import { SeededRng } from '../core/rng';
import type { SafeStorage } from '../core/storage';
import type { GameMeta } from '../core/types';
import { MEDALS } from './medals';
import { PROFILES, SEGMENTS, type Segment } from './profiles';
import { GAME_LIST } from './registry';

export const MEDAL_NAMES = ['Đồng', 'Bạc', 'Vàng'] as const;
export const medalsOf = (slug: string): readonly [number, number, number] => MEDALS[slug] ?? [100, 300, 1000];
/** Câu kể ba mốc huy chương của một game. */
export const medalLine = (slug: string, unit = 'điểm'): string => `Huy chương: ${medalsOf(slug).map((m, i) => `${MEDAL_NAMES[i].toLowerCase()} từ ${m.toLocaleString('vi-VN')}`).join(', ')} ${unit}.`;
/** 0 là chưa có, 1 đồng, 2 bạc, 3 vàng. */
export const medalAt = (slug: string, score: number): number => medalsOf(slug).filter((m) => score >= m).length;

/** Ngày theo giờ máy người chơi, dạng 2026-12-25. */
export const dayOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Ba game của ngày: ai mở cùng ngày cũng thấy như nhau, ba kiểu chơi khác nhau. */
export function daily(day: string): GameMeta[] {
  const rng = new SeededRng([...day].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7));
  const segs = Object.keys(SEGMENTS) as Segment[];
  while (segs.length > 3) segs.splice(rng.int(0, segs.length), 1);
  return segs.map((s) => {
    const pool = GAME_LIST.filter((g) => PROFILES[g.slug]?.seg === s);
    return pool[rng.int(0, pool.length)];
  });
}

/** Mã ván hôm nay: ai chơi cùng ngày cũng gặp cùng một ván mở đầu, nên so điểm được. */
export const dailySeed = (day: string, slug: string): number => 1 + ([...`${day}/${slug}`].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 11) % 999_983);

/** Ghi lại hôm nay đã đạt huy chương đồng ở game này. */
export function saveDay(storage: SafeStorage, slug: string, score: number, now = new Date()): void {
  if (score >= medalsOf(slug)[0]) storage.setItem(`rlc_${slug}_day`, dayOf(now));
}
export const doneOn = (storage: SafeStorage, slug: string, day: string): boolean => storage.getItem(`rlc_${slug}_day`) === day;

/** Số ngày liền xong cả ba game. Bỏ một ngày thì đếm lại từ đầu. */
export function streak(storage: SafeStorage, now = new Date()): number {
  const today = dayOf(now);
  const before = dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const s = storage.getJson<{ last: string; n: number }>('rlc_streak', { last: '', n: 0 });
  const all = daily(today).every((g) => doneOn(storage, g.slug, today));
  if (all && s.last !== today) {
    const n = s.last === before ? s.n + 1 : 1;
    storage.setJson('rlc_streak', { last: today, n });
    return n;
  }
  return s.last === today || s.last === before ? s.n : 0;
}
