import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { CoSim } from './sim';
import { CoView } from './view';

mount(GAMES['co-la-dinh'], (m, st, seed) => new CoSim(m, st, seed), (sim) => new CoView(sim));
