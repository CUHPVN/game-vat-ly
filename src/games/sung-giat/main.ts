import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { SungGiatSim } from './sim';
import { TOUR } from './tour';
import { SungGiatView } from './view';

mount(GAMES['sung-giat'], GUIDE, TOUR, (m, st, seed) => new SungGiatSim(m, st, seed), (sim) => new SungGiatView(sim));
