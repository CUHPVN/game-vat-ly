import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DuSim } from './sim';
import { DuView } from './view';

mount(GAMES['du-cat-canh'], GUIDE, (m, st, seed) => new DuSim(m, st, seed), (sim) => new DuView(sim));
