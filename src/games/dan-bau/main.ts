import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DanBauSim } from './sim';
import { DanBauView } from './view';

mount(GAMES['dan-bau'], GUIDE, (m, st, seed) => new DanBauSim(m, st, seed), (sim) => new DanBauView(sim));
