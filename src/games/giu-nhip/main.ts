import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GiuNhipSim } from './sim';
import { GiuNhipView } from './view';

mount(GAMES['giu-nhip'], (m, st, seed) => new GiuNhipSim(m, st, seed), (sim) => new GiuNhipView(sim));
