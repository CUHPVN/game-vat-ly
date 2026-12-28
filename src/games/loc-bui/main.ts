import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { LocBuiSim } from './sim';
import { TOUR } from './tour';
import { LocBuiView } from './view';

mount(GAMES['loc-bui'], GUIDE, TOUR, (m, st, seed) => new LocBuiSim(m, st, seed), (sim) => new LocBuiView(sim));
