import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { BenhVienSim } from './sim';
import { BenhVienView } from './view';

mount(GAMES['benh-vien-dien'], (m, st, seed) => new BenhVienSim(m, st, seed), (sim) => new BenhVienView(sim));
