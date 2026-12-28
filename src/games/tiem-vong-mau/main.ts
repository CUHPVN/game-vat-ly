import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TiemVongMauSim } from './sim';
import { TOUR } from './tour';
import { TiemVongMauView } from './view';

mount(GAMES['tiem-vong-mau'], GUIDE, TOUR, (m, st, seed) => new TiemVongMauSim(m, st, seed), (sim) => new TiemVongMauView(sim));
