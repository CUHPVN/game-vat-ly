import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { HaiDangSim } from './sim';
import { HaiDangView } from './view';

mount(GAMES['hai-dang'], GUIDE, (m, st, seed) => new HaiDangSim(m, st, seed), (sim) => new HaiDangView(sim));
