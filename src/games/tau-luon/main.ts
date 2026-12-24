import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { TauLuonSim } from './sim';
import { TauLuonView } from './view';

mount(GAMES['tau-luon'], (m, st, seed) => new TauLuonSim(m, st, seed), (sim) => new TauLuonView(sim));
