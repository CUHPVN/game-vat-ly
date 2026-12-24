import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { BiDienSim } from './sim';
import { BiDienView } from './view';

mount(GAMES['bi-dien'], (m, st, seed) => new BiDienSim(m, st, seed), (sim) => new BiDienView(sim));
