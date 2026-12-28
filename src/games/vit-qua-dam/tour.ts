import { least, move, tap, type Tour } from '../../tour/types';
import type { VitSim } from './sim';

const duck = (s: VitSim): VitSim['ducks'][number] | undefined => least(s.ducks.filter((d) => !d.done && d.x < 930), (d) => d.hp * 400 + d.x);
export const TOUR: Tour<VitSim> = [
  { say: 'Rê chuột lên đàn vịt, dải nước lặng sẽ tới chỗ chúng', at: (s) => { const d = duck(s); return d ? move(d.x, d.y) : null; }, done: (_, v) => v.t > 2 && v.moved > 60 },
  { say: 'Bấm chuột để đổi dải lặng thưa hay dày', at: (s) => { const d = duck(s); return d ? tap(d.x, d.y) : null; }, mark: (s) => s.li, done: (s, v) => s.li !== v.mark },
];
