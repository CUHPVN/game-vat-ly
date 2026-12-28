import { button, tap, type At, type Spot, type Tour } from '../../tour/types';
import type { CoNamChamSim } from './sim';

type Plan = NonNullable<ReturnType<CoNamChamSim['think']>>;
const memo = new WeakMap<CoNamChamSim, { key: string; p: Plan | null }>();
const at = (x: number, y: number): Spot => tap(24 + (x + 0.5) * 68, 66 + (y + 0.5) * 68);
/** Nước đi tính một lần cho mỗi thế cờ, xe đi rồi vẫn giữ để còn bắn. */
const plan = (s: CoNamChamSim): Plan | null => {
  const key = `${s.round}/${s.turn}/${s.board.cars.filter((c) => c.shot).length}`;
  const old = memo.get(s);
  if (old?.key === key) return old.p;
  const p = s.think() ?? null;
  memo.set(s, { key, p });
  return p;
};
const next = (s: CoNamChamSim): Spot | null => {
  if (s.stage !== 'ban') return null;
  const p = plan(s);
  if (!p) return button;
  const car = s.board.cars[p.car];
  if (car.x === p.x && car.y === p.y && p.bot < 0) return button;
  if (s.sel !== p.car) return at(car.x, car.y);
  if (car.x !== p.x || car.y !== p.y) return at(p.x, p.y);
  const bot = s.board.bots.find((q) => q.id === p.bot);
  return bot ? at(bot.x, bot.y) : button;
};
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: CoNamChamSim): At[] => [...s.board.cars, ...s.board.bots].map((q): At => [58 + q.x * 68, 100 + q.y * 68]);
export const TOUR: Tour<CoNamChamSim> = [
  { say: 'Bấm chọn một xe nam châm', keep, at: next, done: (s) => { const p = plan(s); return !p || s.sel === p.car; } },
  { say: 'Bấm ô xanh để đi, rồi bấm vào robot thẳng hàng để đẩy nó', keep, at: next, done: (s) => s.board.cars.some((c) => c.shot) || !plan(s) || s.stage !== 'ban' },
  { say: 'Xong cả hai xe thì bấm Kết thúc lượt', keep, at: next, mark: (s) => s.round * 100 + s.turn, done: (s, v) => s.stage !== 'ban' || s.round * 100 + s.turn > v.mark },
];
