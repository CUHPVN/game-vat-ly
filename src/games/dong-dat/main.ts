import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DongDatSim } from './sim';
import { TOUR } from './tour';
import { DongDatView } from './view';

mount(GAMES['dong-dat'], GUIDE, TOUR, (m, st, seed) => new DongDatSim(m, st, seed), (sim) => new DongDatView(sim));
