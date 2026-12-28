import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { RanSim } from './sim';
import { RanView } from './view';

mount(GAMES['ran-dong'], GUIDE, (m, st, seed) => new RanSim(m, st, seed), (sim) => new RanView(sim));
