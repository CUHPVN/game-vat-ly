import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DuSim } from './sim';
import { DuView } from './view';

mount(GAMES['du-cat-canh'], (m, st, seed) => new DuSim(m, st, seed), (sim) => new DuView(sim));
