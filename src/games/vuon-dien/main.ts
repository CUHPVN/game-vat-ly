import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { VuonDienSim } from './sim';
import { VuonDienView } from './view';

mount(GAMES['vuon-dien'], (m, st, seed) => new VuonDienSim(m, st, seed), (sim) => new VuonDienView(sim));
