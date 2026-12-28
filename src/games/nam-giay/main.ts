import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { NamGiaySim } from './sim';
import { NamGiayView } from './view';

mount(GAMES['nam-giay'], GUIDE, (m, st, seed) => new NamGiaySim(m, st, seed), (sim) => new NamGiayView(sim));
