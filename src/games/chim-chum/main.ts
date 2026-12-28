import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ChimChumSim } from './sim';
import { ChimChumView } from './view';

mount(GAMES['chim-chum'], GUIDE, (m, st, seed) => new ChimChumSim(m, st, seed), (sim) => new ChimChumView(sim));
