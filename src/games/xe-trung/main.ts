import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { XeTrungSim } from './sim';
import { XeTrungView } from './view';

mount(GAMES['xe-trung'], GUIDE, (m, st, seed) => new XeTrungSim(m, st, seed), (sim) => new XeTrungView(sim));
