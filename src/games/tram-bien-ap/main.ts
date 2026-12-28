import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TramBienApSim } from './sim';
import { TOUR } from './tour';
import { TramBienApView } from './view';

mount(GAMES['tram-bien-ap'], GUIDE, TOUR, (m, st, seed) => new TramBienApSim(m, st, seed), (sim) => new TramBienApView(sim));
