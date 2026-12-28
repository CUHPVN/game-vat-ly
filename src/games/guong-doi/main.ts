import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { GuongDoiSim } from './sim';
import { TOUR } from './tour';
import { GuongDoiView } from './view';

mount(GAMES['guong-doi'], GUIDE, TOUR, (m, st, seed) => new GuongDoiSim(m, st, seed), (sim) => new GuongDoiView(sim));
