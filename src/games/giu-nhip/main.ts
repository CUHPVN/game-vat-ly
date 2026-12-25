import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DieuDo } from './campaign';
import { GiuNhipSim } from './sim';
import { GiuNhipView } from './view';

mount(GAMES['giu-nhip'], (m, st, seed) => new GiuNhipSim(m, st, seed), (sim) => new GiuNhipView(sim), (sim, st) => new DieuDo(sim, st));
