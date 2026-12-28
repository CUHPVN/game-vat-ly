import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { NhayTuSim } from './sim';
import { TOUR } from './tour';
import { NhayTuView } from './view';

mount(GAMES['nhay-tu'], GUIDE, TOUR, (m, st, seed) => new NhayTuSim(m, st, seed), (sim) => new NhayTuView(sim));
