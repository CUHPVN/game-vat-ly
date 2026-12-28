import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DienBaoSim } from './sim';
import { DienBaoView } from './view';

mount(GAMES['dien-bao'], GUIDE, (m, st, seed) => new DienBaoSim(m, st, seed), (sim) => new DienBaoView(sim));
