import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DoKimLoaiSim } from './sim';
import { TOUR } from './tour';
import { DoKimLoaiView } from './view';

mount(GAMES['do-kim-loai'], GUIDE, TOUR, (m, st, seed) => new DoKimLoaiSim(m, st, seed), (sim) => new DoKimLoaiView(sim));
