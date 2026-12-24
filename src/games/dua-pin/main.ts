import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DuaPinSim } from './sim';
import { DuaPinView } from './view';

mount(GAMES['dua-pin'], (m, st, seed) => new DuaPinSim(m, st, seed), (sim) => new DuaPinView(sim));
