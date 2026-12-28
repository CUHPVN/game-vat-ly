import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ThapBanhSim } from './sim';
import { TOUR } from './tour';
import { ThapBanhView } from './view';

mount(GAMES['thap-banh'], GUIDE, TOUR, (m, st, seed) => new ThapBanhSim(m, st, seed), (sim) => new ThapBanhView(sim));
