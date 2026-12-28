import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DanhLuaSim } from './sim';
import { TOUR } from './tour';
import { DanhLuaView } from './view';

mount(GAMES['danh-lua'], GUIDE, TOUR, (m, st, seed) => new DanhLuaSim(m, st, seed), (sim) => new DanhLuaView(sim));
