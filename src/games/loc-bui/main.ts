import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { LocBuiSim } from './sim';
import { LocBuiView } from './view';

mount(GAMES['loc-bui'], (m, st, seed) => new LocBuiSim(m, st, seed), (sim) => new LocBuiView(sim));
