import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DoKimLoaiSim } from './sim';
import { DoKimLoaiView } from './view';

mount(GAMES['do-kim-loai'], (m, st, seed) => new DoKimLoaiSim(m, st, seed), (sim) => new DoKimLoaiView(sim));
