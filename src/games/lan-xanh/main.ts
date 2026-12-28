import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { LanXanhSim } from './sim';
import { LanXanhView } from './view';

mount(GAMES['lan-xanh'], GUIDE, (m, st, seed) => new LanXanhSim(m, st, seed), (sim) => new LanXanhView(sim));
