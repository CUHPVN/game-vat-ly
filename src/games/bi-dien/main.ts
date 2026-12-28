import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BiDienSim } from './sim';
import { BiDienView } from './view';

mount(GAMES['bi-dien'], GUIDE, (m, st, seed) => new BiDienSim(m, st, seed), (sim) => new BiDienView(sim));
