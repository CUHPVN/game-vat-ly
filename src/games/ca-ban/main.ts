import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CaBanSim } from './sim';
import { TOUR } from './tour';
import { CaBanView } from './view';

mount(GAMES['ca-ban'], GUIDE, TOUR, (m, st, seed) => new CaBanSim(m, st, seed), (sim) => new CaBanView(sim));
