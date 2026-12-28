import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { HaiDangSim } from './sim';
import { TOUR } from './tour';
import { HaiDangView } from './view';

mount(GAMES['hai-dang'], GUIDE, TOUR, (m, st, seed) => new HaiDangSim(m, st, seed), (sim) => new HaiDangView(sim));
