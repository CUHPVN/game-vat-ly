import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CoSim } from './sim';
import { TOUR } from './tour';
import { CoView } from './view';

mount(GAMES['co-la-dinh'], GUIDE, TOUR, (m, st, seed) => new CoSim(m, st, seed), (sim) => new CoView(sim));
