import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DuSim } from './sim';
import { TOUR } from './tour';
import { DuView } from './view';

mount(GAMES['du-cat-canh'], GUIDE, TOUR, (m, st, seed) => new DuSim(m, st, seed), (sim) => new DuView(sim));
