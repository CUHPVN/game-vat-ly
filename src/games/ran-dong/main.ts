import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { RanSim } from './sim';
import { TOUR } from './tour';
import { RanView } from './view';

mount(GAMES['ran-dong'], GUIDE, TOUR, (m, st, seed) => new RanSim(m, st, seed), (sim) => new RanView(sim));
