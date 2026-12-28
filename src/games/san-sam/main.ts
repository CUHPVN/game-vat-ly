import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { SanSamSim } from './sim';
import { TOUR } from './tour';
import { SanSamView } from './view';

mount(GAMES['san-sam'], GUIDE, TOUR, (m, st, seed) => new SanSamSim(m, st, seed), (sim) => new SanSamView(sim));
