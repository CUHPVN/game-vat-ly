import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DemTiecSim } from './sim';
import { DemTiecView } from './view';

mount(GAMES['dem-tiec'], (m, st, seed) => new DemTiecSim(m, st, seed), (sim) => new DemTiecView(sim));
