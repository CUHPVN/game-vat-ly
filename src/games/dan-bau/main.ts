import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DanBauSim } from './sim';
import { DanBauView } from './view';

mount(GAMES['dan-bau'], (m, st, seed) => new DanBauSim(m, st, seed), (sim) => new DanBauView(sim));
