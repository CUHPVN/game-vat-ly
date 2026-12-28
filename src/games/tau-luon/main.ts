import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TauLuonSim } from './sim';
import { TOUR } from './tour';
import { TauLuonView } from './view';

mount(GAMES['tau-luon'], GUIDE, TOUR, (m, st, seed) => new TauLuonSim(m, st, seed), (sim) => new TauLuonView(sim));
