import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DaoCucSim } from './sim';
import { DaoCucView } from './view';

mount(GAMES['dao-cuc'], (m, st, seed) => new DaoCucSim(m, st, seed), (sim) => new DaoCucView(sim));
