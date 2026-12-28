import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { XeTrungSim } from './sim';
import { TOUR } from './tour';
import { XeTrungView } from './view';

mount(GAMES['xe-trung'], GUIDE, TOUR, (m, st, seed) => new XeTrungSim(m, st, seed), (sim) => new XeTrungView(sim));
