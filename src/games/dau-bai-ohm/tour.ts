import { drag, least, tap, type At, type Tour } from '../../tour/types';
import type { OhmSim } from './sim';

/** Lá vừa sức: số ôm nhỏ thì đánh đau, nhưng nhỏ quá là cháy cầu chì. */
const card = (s: OhmSim): OhmSim['cards'][number] | undefined => least(s.cards.filter((c) => c.zone === 'hand' && c.r > 1), (c) => Math.abs(c.r - 6));
/** Lời nhắc chừa những chỗ này ra. */
const keep = (s: OhmSim): At[] => s.cards.flatMap((c): At[] => [[c.x, c.y - 40], [c.x, c.y + 30]]);
export const TOUR: Tour<OhmSim> = [
  { say: 'Bấm một lá để đưa vào ô đánh', keep, at: (s) => { const c = s.busy > 0 || s.t < 0.6 ? undefined : card(s); return c ? tap(c.x, c.y) : null; }, done: (s) => s.cards.some((c) => c.zone === 'atk') },
  { say: 'Kéo một lá sang ô bên phải để đỡ đòn', keep, at: (s) => { const c = card(s); return c ? drag([c.x, c.y], [730, 270]) : null; }, done: (s) => s.cards.some((c) => c.zone === 'def') },
  { say: 'Xong thì bấm Đóng mạch', keep, at: () => tap(850, 460), done: (s) => s.busy > 0 },
];
