import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { TauNgamSim } from './sim';
import { TauNgamView } from './view';

mount(GAMES['tau-ngam'], (m, st, seed) => new TauNgamSim(m, st, seed), (sim) => new TauNgamView(sim));
