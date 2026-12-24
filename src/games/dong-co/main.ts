import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DongCoSim } from './sim';
import { DongCoView } from './view';

mount(GAMES['dong-co'], (m, st, seed) => new DongCoSim(m, st, seed), (sim) => new DongCoView(sim));
