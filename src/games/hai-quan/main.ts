import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { HaiQuanSim } from './sim';
import { TOUR } from './tour';
import { HaiQuanView } from './view';

mount(GAMES['hai-quan'], GUIDE, TOUR, (m, st, seed) => new HaiQuanSim(m, st, seed), (sim) => new HaiQuanView(sim));
