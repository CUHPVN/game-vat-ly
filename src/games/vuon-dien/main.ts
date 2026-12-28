import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VuonDienSim } from './sim';
import { VuonDienView } from './view';

mount(GAMES['vuon-dien'], GUIDE, (m, st, seed) => new VuonDienSim(m, st, seed), (sim) => new VuonDienView(sim));
