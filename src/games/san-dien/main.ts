import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { SanDienSim } from './sim';
import { SanDienView } from './view';

mount(GAMES['san-dien'], (m, st, seed) => new SanDienSim(m, st, seed), (sim) => new SanDienView(sim));
