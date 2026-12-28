import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DaoCucSim } from './sim';
import { DaoCucView } from './view';

mount(GAMES['dao-cuc'], GUIDE, (m, st, seed) => new DaoCucSim(m, st, seed), (sim) => new DaoCucView(sim));
