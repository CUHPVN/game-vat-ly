import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { NamGiaySim } from './sim';
import { NamGiayView } from './view';

mount(GAMES['nam-giay'], (m, st, seed) => new NamGiaySim(m, st, seed), (sim) => new NamGiayView(sim));
