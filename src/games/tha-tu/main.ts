import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ThaTuSim } from './sim';
import { TOUR } from './tour';
import { ThaTuView } from './view';

mount(GAMES['tha-tu'], GUIDE, TOUR, (m, st, seed) => new ThaTuSim(m, st, seed), (sim) => new ThaTuView(sim));
