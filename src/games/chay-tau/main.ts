import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { SaBan } from './campaign';
import { ChayTauSim } from './sim';
import { TOUR } from './tour';
import { ChayTauView } from './view';

mount(GAMES['chay-tau'], GUIDE, TOUR, (m, st, seed) => new ChayTauSim(m, st, seed), (sim) => new ChayTauView(sim), (sim, st) => new SaBan(sim, st));
