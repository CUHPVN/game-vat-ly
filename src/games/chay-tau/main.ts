import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { ChayTauSim } from './sim';
import { ChayTauView } from './view';

mount(GAMES['chay-tau'], (m, st, seed) => new ChayTauSim(m, st, seed), (sim) => new ChayTauView(sim));
