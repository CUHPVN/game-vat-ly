import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DoiNangLuongSim } from './sim';
import { TOUR } from './tour';
import { DoiNangLuongView } from './view';

mount(GAMES['doi-nang-luong'], GUIDE, TOUR, (m, st, seed) => new DoiNangLuongSim(m, st, seed), (sim) => new DoiNangLuongView(sim));
