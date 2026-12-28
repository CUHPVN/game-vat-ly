import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TrungHoaSim } from './sim';
import { TrungHoaView } from './view';

mount(GAMES['trung-hoa'], GUIDE, (m, st, seed) => new TrungHoaSim(m, st, seed), (sim) => new TrungHoaView(sim));
