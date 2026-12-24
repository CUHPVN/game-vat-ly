import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DienBaoSim } from './sim';
import { DienBaoView } from './view';

mount(GAMES['dien-bao'], (m, st, seed) => new DienBaoSim(m, st, seed), (sim) => new DienBaoView(sim));
