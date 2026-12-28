import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TrungHoaSim } from './sim';
import { TOUR } from './tour';
import { TrungHoaView } from './view';

mount(GAMES['trung-hoa'], GUIDE, TOUR, (m, st, seed) => new TrungHoaSim(m, st, seed), (sim) => new TrungHoaView(sim));
