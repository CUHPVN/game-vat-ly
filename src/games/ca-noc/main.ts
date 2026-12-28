import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CaNocSim } from './sim';
import { CaNocView } from './view';

mount(GAMES['ca-noc'], GUIDE, (m, st, seed) => new CaNocSim(m, st, seed), (sim) => new CaNocView(sim));
