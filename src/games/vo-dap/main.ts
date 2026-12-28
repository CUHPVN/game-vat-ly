import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VoDapSim } from './sim';
import { VoDapView } from './view';

mount(GAMES['vo-dap'], GUIDE, (m, st, seed) => new VoDapSim(m, st, seed), (sim) => new VoDapView(sim));
