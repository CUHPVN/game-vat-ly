import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { SoTayThuKho } from './campaign';
import { SanDienSim } from './sim';
import { SanDienView } from './view';

mount(GAMES['san-dien'], GUIDE, (m, st, seed) => new SanDienSim(m, st, seed), (sim) => new SanDienView(sim), (sim, st) => new SoTayThuKho(sim, st));
