import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CaNocSim } from './sim';
import { TOUR } from './tour';
import { CaNocView } from './view';

mount(GAMES['ca-noc'], GUIDE, TOUR, (m, st, seed) => new CaNocSim(m, st, seed), (sim) => new CaNocView(sim));
