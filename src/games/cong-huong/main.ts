import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { CongHuongSim } from './sim';
import { CongHuongView } from './view';

mount(GAMES['cong-huong'], (m, st, seed) => new CongHuongSim(m, st, seed), (sim) => new CongHuongView(sim));
