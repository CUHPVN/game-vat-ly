import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { TrungHoaSim } from './sim';
import { TrungHoaView } from './view';

mount(GAMES['trung-hoa'], (m, st, seed) => new TrungHoaSim(m, st, seed), (sim) => new TrungHoaView(sim));
