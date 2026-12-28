import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VuonDienSim } from './sim';
import { TOUR } from './tour';
import { VuonDienView } from './view';

mount(GAMES['vuon-dien'], GUIDE, TOUR, (m, st, seed) => new VuonDienSim(m, st, seed), (sim) => new VuonDienView(sim));
