import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { PhanhTuSim } from './sim';
import { PhanhTuView } from './view';

mount(GAMES['phanh-tu'], (m, st, seed) => new PhanhTuSim(m, st, seed), (sim) => new PhanhTuView(sim));
