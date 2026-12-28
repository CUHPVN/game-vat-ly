import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BenhVienSim } from './sim';
import { TOUR } from './tour';
import { BenhVienView } from './view';

mount(GAMES['benh-vien-dien'], GUIDE, TOUR, (m, st, seed) => new BenhVienSim(m, st, seed), (sim) => new BenhVienView(sim));
