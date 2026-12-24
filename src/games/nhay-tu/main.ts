import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { NhayTuSim } from './sim';
import { NhayTuView } from './view';

mount(GAMES['nhay-tu'], (m, st, seed) => new NhayTuSim(m, st, seed), (sim) => new NhayTuView(sim));
