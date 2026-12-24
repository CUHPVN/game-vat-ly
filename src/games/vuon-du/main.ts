import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { VuonDuSim } from './sim';
import { VuonDuView } from './view';

mount(GAMES['vuon-du'], (m, st, seed) => new VuonDuSim(m, st, seed), (sim) => new VuonDuView(sim));
