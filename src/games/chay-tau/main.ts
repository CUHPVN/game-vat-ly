import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { SaBan } from './campaign';
import { ChayTauSim } from './sim';
import { ChayTauView } from './view';

mount(GAMES['chay-tau'], (m, st, seed) => new ChayTauSim(m, st, seed), (sim) => new ChayTauView(sim), (sim, st) => new SaBan(sim, st));
