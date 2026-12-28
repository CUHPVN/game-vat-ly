import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DuaPinSim } from './sim';
import { DuaPinView } from './view';

mount(GAMES['dua-pin'], GUIDE, (m, st, seed) => new DuaPinSim(m, st, seed), (sim) => new DuaPinView(sim));
