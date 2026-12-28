import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DoiSim } from './sim';
import { DoiView } from './view';

mount(GAMES['doi-dan-duong'], GUIDE, (m, st, seed) => new DoiSim(m, st, seed), (sim) => new DoiView(sim));
