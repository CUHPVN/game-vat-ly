import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { SoTayThuKho } from './campaign';
import { SanDienSim } from './sim';
import { TOUR } from './tour';
import { SanDienView } from './view';

mount(GAMES['san-dien'], GUIDE, TOUR, (m, st, seed) => new SanDienSim(m, st, seed), (sim) => new SanDienView(sim), (sim, st) => new SoTayThuKho(sim, st));
