import { tap, type At, type Tour } from '../../tour/types';
import type { VuonDienSim } from './sim';

const ROW = ['bep', 'den', 'binh', 'rao', 'pin'];
const pickUp = (k: string): ReturnType<typeof tap> => tap(96 + ROW.indexOf(k) * 132, 480);
const cell = (r: number, c: number): ReturnType<typeof tap> => tap(178 + 92 * (c + 0.5), 72 + 86 * (r + 0.5));
/** Luống đang có sâu, chưa có thì luống đầu. */
const row = (s: VuonDienSim): number => s.bugs[0]?.row ?? 0;
/** Lời nhắc chừa những chỗ này ra. */
const keep = (): At[] => ROW.map((_, i): At => [96 + i * 132, 470]);
export const TOUR: Tour<VuonDienSim> = [
  { say: 'Bấm chọn một máy ở hàng dưới', keep, at: (s) => (s.cash >= 50 ? pickUp('bep') : null), done: (s, v) => s.sel === 'bep' && v.hits > 0 },
  { say: 'Rồi bấm vào một ô trên luống để đặt máy', keep, at: (s) => (s.cash >= 50 ? cell(row(s), 5) : null), mark: (s) => s.devs.length, done: (s, v) => s.devs.length > v.mark },
  { say: 'Pin làm mọi máy cùng luống mạnh lên. Chọn pin', keep, at: (s) => (s.cash >= 40 ? pickUp('pin') : null), done: (s) => s.sel === 'pin' },
  { say: 'Đặt pin vào cùng luống với máy', keep, at: (s) => { const d = s.devs.find((q) => q.kind !== 'pin'); return d && s.cash >= 40 ? cell(d.row, 0) : null; }, mark: (s) => s.devs.length, done: (s, v) => s.devs.length > v.mark },
];
