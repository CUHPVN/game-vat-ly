import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ThaKeoSim } from './sim';
import { TOUR } from './tour';
import { ThaKeoView } from './view';

mount(GAMES['tha-keo'], GUIDE, TOUR, (m, st, seed) => new ThaKeoSim(m, st, seed), (sim) => new ThaKeoView(sim));
