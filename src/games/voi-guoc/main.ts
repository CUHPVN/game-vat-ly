import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { VoiGuocSim } from './sim';
import { VoiGuocView } from './view';

mount(GAMES['voi-guoc'], (m, st, seed) => new VoiGuocSim(m, st, seed), (sim) => new VoiGuocView(sim));
