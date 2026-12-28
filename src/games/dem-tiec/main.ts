import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DemTiecSim } from './sim';
import { TOUR } from './tour';
import { DemTiecView } from './view';

mount(GAMES['dem-tiec'], GUIDE, TOUR, (m, st, seed) => new DemTiecSim(m, st, seed), (sim) => new DemTiecView(sim));
