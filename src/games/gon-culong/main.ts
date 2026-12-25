import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GiaiGon } from './campaign';
import { GonSim } from './sim';
import { GonView } from './view';

mount(GAMES['gon-culong'], (m, st, seed) => new GonSim(m, st, seed), (sim) => new GonView(sim), (sim, st) => new GiaiGon(sim, st));
