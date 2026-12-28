import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ThaHangSim } from './sim';
import { TOUR } from './tour';
import { ThaHangView } from './view';

mount(GAMES['tha-hang'], GUIDE, TOUR, (m, st, seed) => new ThaHangSim(m, st, seed), (sim) => new ThaHangView(sim));
