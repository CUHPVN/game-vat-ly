import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DoiSim } from './sim';
import { DoiView } from './view';

mount(GAMES['doi-dan-duong'], (m, st, seed) => new DoiSim(m, st, seed), (sim) => new DoiView(sim));
