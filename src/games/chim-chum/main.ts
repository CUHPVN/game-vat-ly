import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ChimChumSim } from './sim';
import { TOUR } from './tour';
import { ChimChumView } from './view';

mount(GAMES['chim-chum'], GUIDE, TOUR, (m, st, seed) => new ChimChumSim(m, st, seed), (sim) => new ChimChumView(sim));
