import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DoiNangLuongSim } from './sim';
import { DoiNangLuongView } from './view';

mount(GAMES['doi-nang-luong'], (m, st, seed) => new DoiNangLuongSim(m, st, seed), (sim) => new DoiNangLuongView(sim));
