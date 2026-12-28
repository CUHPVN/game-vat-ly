import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DanhLuaSim } from './sim';
import { DanhLuaView } from './view';

mount(GAMES['danh-lua'], GUIDE, (m, st, seed) => new DanhLuaSim(m, st, seed), (sim) => new DanhLuaView(sim));
