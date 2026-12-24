import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { ThapBanhSim } from './sim';
import { ThapBanhView } from './view';

mount(GAMES['thap-banh'], (m, st, seed) => new ThapBanhSim(m, st, seed), (sim) => new ThapBanhView(sim));
