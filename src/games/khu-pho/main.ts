import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { KhuPhoSim } from './sim';
import { TOUR } from './tour';
import { KhuPhoView } from './view';

mount(GAMES['khu-pho'], GUIDE, TOUR, (m, st, seed) => new KhuPhoSim(m, st, seed), (sim) => new KhuPhoView(sim));
