import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ThapBanhSim } from './sim';
import { ThapBanhView } from './view';

mount(GAMES['thap-banh'], GUIDE, (m, st, seed) => new ThapBanhSim(m, st, seed), (sim) => new ThapBanhView(sim));
