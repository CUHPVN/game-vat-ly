import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BaiVectoSim } from './sim';
import { TOUR } from './tour';
import { BaiVectoView } from './view';

mount(GAMES['bai-vecto'], GUIDE, TOUR, (m, st, seed) => new BaiVectoSim(m, st, seed), (sim) => new BaiVectoView(sim));
