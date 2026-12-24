import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { ThaHangSim } from './sim';
import { ThaHangView } from './view';

mount(GAMES['tha-hang'], (m, st, seed) => new ThaHangSim(m, st, seed), (sim) => new ThaHangView(sim));
