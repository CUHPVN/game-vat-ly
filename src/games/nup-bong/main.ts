import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { NupBongSim } from './sim';
import { TOUR } from './tour';
import { NupBongView } from './view';

mount(GAMES['nup-bong'], GUIDE, TOUR, (m, st, seed) => new NupBongSim(m, st, seed), (sim) => new NupBongView(sim));
