import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { PhanhTuSim } from './sim';
import { TOUR } from './tour';
import { PhanhTuView } from './view';

mount(GAMES['phanh-tu'], GUIDE, TOUR, (m, st, seed) => new PhanhTuSim(m, st, seed), (sim) => new PhanhTuView(sim));
