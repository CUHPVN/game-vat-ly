import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BongBanSim } from './sim';
import { TOUR } from './tour';
import { BongBanView } from './view';

mount(GAMES['bong-ban-lc'], GUIDE, TOUR, (m, st, seed) => new BongBanSim(m, st, seed), (sim) => new BongBanView(sim));
