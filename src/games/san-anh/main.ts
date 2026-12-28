import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { SanAnhSim } from './sim';
import { TOUR } from './tour';
import { SanAnhView } from './view';

mount(GAMES['san-anh'], GUIDE, TOUR, (m, st, seed) => new SanAnhSim(m, st, seed), (sim) => new SanAnhView(sim));
