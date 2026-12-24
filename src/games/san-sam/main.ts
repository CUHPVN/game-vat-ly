import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { SanSamSim } from './sim';
import { SanSamView } from './view';

mount(GAMES['san-sam'], (m, st, seed) => new SanSamSim(m, st, seed), (sim) => new SanSamView(sim));
