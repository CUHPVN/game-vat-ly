import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { NhayTuSim } from './sim';
import { NhayTuView } from './view';

mount(GAMES['nhay-tu'], GUIDE, (m, st, seed) => new NhayTuSim(m, st, seed), (sim) => new NhayTuView(sim));
