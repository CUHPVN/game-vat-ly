import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DongDatSim } from './sim';
import { DongDatView } from './view';

mount(GAMES['dong-dat'], GUIDE, (m, st, seed) => new DongDatSim(m, st, seed), (sim) => new DongDatView(sim));
