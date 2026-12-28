import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CongHuongSim } from './sim';
import { TOUR } from './tour';
import { CongHuongView } from './view';

mount(GAMES['cong-huong'], GUIDE, TOUR, (m, st, seed) => new CongHuongSim(m, st, seed), (sim) => new CongHuongView(sim));
