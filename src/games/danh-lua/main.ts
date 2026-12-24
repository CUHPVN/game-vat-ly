import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DanhLuaSim } from './sim';
import { DanhLuaView } from './view';

mount(GAMES['danh-lua'], (m, st, seed) => new DanhLuaSim(m, st, seed), (sim) => new DanhLuaView(sim));
