import { tap, when, type Tour } from '../../tour/types';
import type { BiDienSim } from './sim';

/** Bi sắp rơi tới tay gạt nào. */
const side = (s: BiDienSim): number => (s.ball.x < 480 ? 250 : 710);
const near = (s: BiDienSim): boolean => { const b = s.ball; return s.ready <= 0 && b.y + b.vy * 0.05 > 446 && b.vy > -40 && b.y < 520 && b.x > 384 && b.x < 576; };
export const TOUR: Tour<BiDienSim> = [
  { say: 'Bấm để thả bi xuống bàn', at: (s) => (s.ready > 0 ? tap(480, 330) : null), done: (s) => s.ready <= 0 },
  { say: 'Bi rơi xuống bên nào thì bấm nửa màn hình bên đó để gạt', at: (s) => (s.ready > 0 ? tap(480, 330) : when(near(s), side(s), 400)), mark: (s) => s.lit, done: (_, v) => v.t > 0.5 && v.taps > 0 },
];
