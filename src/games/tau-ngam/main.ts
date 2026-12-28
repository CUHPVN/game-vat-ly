import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TauNgamSim } from './sim';
import { TauNgamView } from './view';

mount(GAMES['tau-ngam'], GUIDE, (m, st, seed) => new TauNgamSim(m, st, seed), (sim) => new TauNgamView(sim));
