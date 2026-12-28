import { tap, type At, type Tour } from '../../tour/types';
import type { DongDatSim } from './sim';

/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: DongDatSim): At[] => s.cities.map((q): At => [q.x, q.y]);
export const TOUR: Tour<DongDatSim> = [
  { say: 'Ba vòng tròn cắt nhau ở đây: tâm động đất. Bấm để báo động', keep, at: (s) => (s.guess || s.known < 3 ? null : tap(s.src.x, s.src.y)), done: (s) => !!s.guess },
];
