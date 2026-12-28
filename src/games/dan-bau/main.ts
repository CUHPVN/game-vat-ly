import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DanBauSim } from './sim';
import { TOUR } from './tour';
import { DanBauView } from './view';

mount(GAMES['dan-bau'], GUIDE, TOUR, (m, st, seed) => new DanBauSim(m, st, seed), (sim) => new DanBauView(sim));
