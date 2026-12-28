import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DongCoSim } from './sim';
import { TOUR } from './tour';
import { DongCoView } from './view';

mount(GAMES['dong-co'], GUIDE, TOUR, (m, st, seed) => new DongCoSim(m, st, seed), (sim) => new DongCoView(sim));
