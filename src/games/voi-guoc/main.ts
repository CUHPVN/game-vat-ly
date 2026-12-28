import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VoiGuocSim } from './sim';
import { VoiGuocView } from './view';

mount(GAMES['voi-guoc'], GUIDE, (m, st, seed) => new VoiGuocSim(m, st, seed), (sim) => new VoiGuocView(sim));
