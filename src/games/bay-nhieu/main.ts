import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VienChinh } from './campaign';
import { BayNhieuSim } from './sim';
import { TOUR } from './tour';
import { BayNhieuView } from './view';

mount(GAMES['bay-nhieu'], GUIDE, TOUR, (m, st, seed) => new BayNhieuSim(m, st, seed), (sim) => new BayNhieuView(sim), (sim, st) => new VienChinh(sim, st));
