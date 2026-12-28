import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { GuongMaSim } from './sim';
import { GuongMaView } from './view';

mount(GAMES['guong-ma'], GUIDE, (m, st, seed) => new GuongMaSim(m, st, seed), (sim) => new GuongMaView(sim));
