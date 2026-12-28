import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BongBanSim } from './sim';
import { BongBanView } from './view';

mount(GAMES['bong-ban-lc'], GUIDE, (m, st, seed) => new BongBanSim(m, st, seed), (sim) => new BongBanView(sim));
