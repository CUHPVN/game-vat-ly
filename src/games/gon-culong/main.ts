import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { GiaiGon } from './campaign';
import { GonSim } from './sim';
import { TOUR } from './tour';
import { GonView } from './view';

mount(GAMES['gon-culong'], GUIDE, TOUR, (m, st, seed) => new GonSim(m, st, seed), (sim) => new GonView(sim), (sim, st) => new GiaiGon(sim, st));
