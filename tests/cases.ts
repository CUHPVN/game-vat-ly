import { Sim } from '../src/core/sim';
import type { SafeStorage } from '../src/core/storage';
import type { GameMeta } from '../src/core/types';

export type Any = Sim & { [k: string]: unknown };
export type Ctor = new (m: GameMeta, st: SafeStorage, seed: number) => Sim;

const mods = import.meta.glob<Record<string, unknown>>('../src/games/*/sim.ts', { eager: true });
/** Lớp mô phỏng của một game: lớp duy nhất trong sim.ts kế thừa Sim. */
export function simOf(slug: string): Ctor {
  const found = Object.values(mods[`../src/games/${slug}/sim.ts`] ?? {}).find((v) => typeof v === 'function' && v.prototype instanceof Sim);
  if (!found) throw new Error(`Không thấy mô phỏng của ${slug}`);
  return found as Ctor;
}

export interface Case {
  /** Người biết chơi được bao nhiêu giây, và phải đạt gì. */
  secs: number;
  good: (s: Any) => boolean;
  /** Bỏ mặc bao lâu thì thua. Infinity: game chờ người chơi, không giục. */
  idleEnds: number;
  /** Người mới tay chậm phải có điểm trong ngần này giây, ván của họ kéo dài ít nhất `lasts` giây. Bỏ trống: game theo lượt, không đo tay. */
  first?: number;
  lasts?: number;
}
const num = (k: string, min: number) => (s: Any): boolean => (s[k] as number) >= min;

export const CASES: Record<string, Case> = {
  'doi-dan-duong': { secs: 120, good: num('eaten', 40), idleEnds: 60, first: 12, lasts: 25 },
  'dao-cuc': { secs: 90, good: num('x', 12000), idleEnds: 30, first: 10, lasts: 15 },
  'cau-tu': { secs: 240, good: num('trucks', 4), idleEnds: 80, first: 8, lasts: 60 },
  'co-la-dinh': { secs: 180, good: num('r', 80), idleEnds: 80, first: 8, lasts: 70 },
  'xep-mach': { secs: 300, good: num('level', 3), idleEnds: Infinity },
  'khu-pho': { secs: 90, good: (s) => (s.served as number) >= 10 && (s.lives as number) > 0, idleEnds: 90, first: 25, lasts: 90 },
  'benh-vien-dien': { secs: 240, good: num('cured', 12), idleEnds: 110, first: 25, lasts: 70 },
  'ran-dong': { secs: 150, good: num('eaten', 30), idleEnds: Infinity, first: 10, lasts: 18 },
  'dau-bai-ohm': { secs: 400, good: num('fight', 5), idleEnds: Infinity },
  'dem-tiec': { secs: 240, good: num('hour', 5), idleEnds: 90, first: 20, lasts: 60 },
  'hai-dang': { secs: 150, good: num('wave', 5), idleEnds: 60, first: 8, lasts: 90 },
  'canh-cut': { secs: 120, good: num('x', 14000), idleEnds: 120, first: 12, lasts: 25 },
  'du-cat-canh': { secs: 260, good: num('bestJump', 600), idleEnds: Infinity, first: 25, lasts: 90 },
  'luot-song': { secs: 200, good: (s) => (s.stars as number[]).length === 3, idleEnds: 40, first: 5, lasts: 90 },
  'nhay-tu': { secs: 60, good: num('jumps', 12), idleEnds: Infinity, first: 4, lasts: 45 },
  'trom-lissajous': { secs: 200, good: num('score', 1500), idleEnds: 260, first: 80, lasts: 90 },
  'cong-huong': { secs: 120, good: num('wave', 4), idleEnds: 60, first: 12, lasts: 60 },
  'thap-banh': { secs: 180, good: (s) => (s.layers as unknown[]).length > 25, idleEnds: 170, first: 12, lasts: 13 },
  'xe-trung': { secs: 200, good: num('market', 4), idleEnds: 200, first: 25, lasts: 30 },
  'vit-qua-dam': { secs: 200, good: num('saved', 25), idleEnds: 120, first: 30, lasts: 50 },
  'dan-bau': { secs: 200, good: num('verse', 5), idleEnds: 90, first: 10, lasts: 40 },
  'san-sam': { secs: 200, good: num('caught', 14), idleEnds: 170, first: 20, lasts: 60 },
  'gon-culong': { secs: 240, good: num('hole', 10), idleEnds: Infinity },
  'loc-bui': { secs: 150, good: num('shift', 6), idleEnds: 90, first: 12, lasts: 45 },
  'tha-tu': { secs: 200, good: num('top', 6), idleEnds: Infinity, first: 8, lasts: 60 },
  'dua-pin': { secs: 240, good: num('round', 5), idleEnds: 90, first: 45, lasts: 18 },
  'dong-co': { secs: 200, good: num('duel', 6), idleEnds: 200, first: 12, lasts: 40 },
  'phanh-tu': { secs: 200, good: num('station', 6), idleEnds: 40, first: 14, lasts: 20 },
  'tram-bien-ap': { secs: 200, good: num('served', 25), idleEnds: 120, first: 14, lasts: 50 },
  'do-song': { secs: 200, good: num('level', 6), idleEnds: 170, first: 12, lasts: 50 },
  'lat-song': { secs: 200, good: num('stage', 6), idleEnds: 60, first: 8, lasts: 20 },
  'bong-ban-lc': { secs: 200, good: num('wave', 6), idleEnds: 60, first: 12, lasts: 25 },
  'vuon-dien': { secs: 300, good: num('wave', 8), idleEnds: 120, first: 35, lasts: 90 },
  'bai-vecto': { secs: 200, good: num('round', 6), idleEnds: Infinity },
  'giu-nhip': { secs: 200, good: num('day', 5), idleEnds: 90, first: 12, lasts: 50 },
  'tiem-vong-mau': { secs: 200, good: num('served', 25), idleEnds: 130, first: 14, lasts: 60 },
  'hai-quan': { secs: 200, good: num('done', 22), idleEnds: 170, first: 16, lasts: 60 },
  'san-dien': { secs: 200, good: num('n', 20), idleEnds: Infinity },
  'vuot-ai': { secs: 120, good: num('passed', 30), idleEnds: 40, first: 8, lasts: 20 },
  'bay-nhieu': { secs: 300, good: (s) => s.t > 200, idleEnds: 120, first: 12, lasts: 60 },
  'chai-hat': { secs: 200, good: num('loop', 6), idleEnds: 150, first: 12, lasts: 60 },
  'vuon-du': { secs: 150, good: num('dist', 12000), idleEnds: Infinity, first: 12, lasts: 20 },
  'ech-song': { secs: 150, good: num('far', 80), idleEnds: 90, first: 8, lasts: 25 },
  'doan-electron': { secs: 200, good: num('level', 5), idleEnds: 60, first: 10, lasts: 20 },
  'bep-dien': { secs: 240, good: num('day', 5), idleEnds: 120, first: 16, lasts: 60 },
  'danh-lua': { secs: 240, good: num('leg', 7), idleEnds: 40, first: 10, lasts: 30 },
  'co-nam-cham': { secs: 200, good: num('round', 5), idleEnds: Infinity },
  'phu-song': { secs: 240, good: num('week', 7), idleEnds: 120, first: 16, lasts: 60 },
  'cau-ca': { secs: 200, good: num('caught', 12), idleEnds: 100, first: 14, lasts: 60 },
  'trung-hoa': { secs: 240, good: num('level', 5), idleEnds: Infinity, first: 10, lasts: 60 },
  'dien-bao': { secs: 240, good: num('wave', 7), idleEnds: 90, first: 12, lasts: 50 },
  'lang-sang': { secs: 240, good: (s) => (s as unknown as { has: { nha: number } }).has.nha >= 34, idleEnds: 205, first: 6, lasts: 180 },
  'tha-keo': { secs: 150, good: num('fed', 25), idleEnds: 70, first: 8, lasts: 25 },
  'dong-dat': { secs: 200, good: num('round', 12), idleEnds: 90, first: 16, lasts: 45 },
  'bi-dien': { secs: 200, good: num('lit', 14), idleEnds: 90, first: 14, lasts: 40 },
  'nam-giay': { secs: 200, good: num('n', 28), idleEnds: 60, first: 10, lasts: 30 },
  'bi-bang': { secs: 240, good: num('wins', 3), idleEnds: 260, first: 60, lasts: 60 },
  'doi-nang-luong': { secs: 200, good: num('total', 20), idleEnds: 130, first: 14, lasts: 45 },
  'chay-tau': { secs: 200, good: num('arrived', 25), idleEnds: 90, first: 14, lasts: 45 },
  'guong-ma': { secs: 200, good: num('wave', 6), idleEnds: 90, first: 10, lasts: 40 },
  'tau-luon': { secs: 200, good: num('station', 5), idleEnds: 60, first: 8, lasts: 30 },
  'ca-ban': { secs: 200, good: num('eaten', 40), idleEnds: 60, first: 8, lasts: 40 },
  'quy-dao': { secs: 200, good: num('hops', 40), idleEnds: 60, first: 8, lasts: 25 },
  'do-kim-loai': { secs: 240, good: num('day', 4), idleEnds: 60, first: 20, lasts: 60 },
  'nup-bong': { secs: 200, good: num('room', 5), idleEnds: 200, first: 25, lasts: 60 },
  'guong-doi': { secs: 200, good: num('got', 35), idleEnds: 90, first: 10, lasts: 40 },
  'tau-ngam': { secs: 200, good: num('trip', 4), idleEnds: 130, first: 50, lasts: 60 },
  'bap-benh': { secs: 200, good: num('bal', 14), idleEnds: 160, first: 20, lasts: 60 },
  'cap-quang': { secs: 200, good: num('linked', 25), idleEnds: 120, first: 14, lasts: 60 },
  'chem-mau': { secs: 200, good: num('cut', 60), idleEnds: 60, first: 8, lasts: 40 },
  'san-anh': { secs: 200, good: num('photos', 30), idleEnds: 60, first: 14, lasts: 40 },
  'tha-hang': { secs: 200, good: num('helped', 30), idleEnds: 60, first: 14, lasts: 40 },
  'ca-noc': { secs: 200, good: num('ate', 60), idleEnds: 90, first: 8, lasts: 40 },
  'lan-xanh': { secs: 200, good: num('passed', 18), idleEnds: 60, first: 14, lasts: 40 },
  'voi-guoc': { secs: 200, good: num('deep', 70), idleEnds: 60, first: 8, lasts: 40 },
  'vo-dap': { secs: 200, good: num('fixed', 40), idleEnds: 90, first: 14, lasts: 60 },
  'chim-chum': { secs: 200, good: num('swaps', 40), idleEnds: 90, first: 14, lasts: 60 },
  'truy-na': { secs: 200, good: num('got', 10), idleEnds: 200, first: 45, lasts: 60 },
  'sung-giat': { secs: 200, good: num('kills', 40), idleEnds: 60, first: 14, lasts: 40 },
  'day-chuyen': { secs: 200, good: num('round', 9), idleEnds: 90, first: 10, lasts: 40 },
};
