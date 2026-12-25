import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { LanXanhSim } from './sim';
import { LanXanhView } from './view';

mount(GAMES['lan-xanh'], (m, st, seed) => new LanXanhSim(m, st, seed), (sim) => new LanXanhView(sim));
