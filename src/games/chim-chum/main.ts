import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { ChimChumSim } from './sim';
import { ChimChumView } from './view';

mount(GAMES['chim-chum'], (m, st, seed) => new ChimChumSim(m, st, seed), (sim) => new ChimChumView(sim));
