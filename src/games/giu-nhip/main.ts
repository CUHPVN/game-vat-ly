import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { DieuDo } from './campaign';
import { GiuNhipSim } from './sim';
import { TOUR } from './tour';
import { GiuNhipView } from './view';

mount(GAMES['giu-nhip'], GUIDE, TOUR, (m, st, seed) => new GiuNhipSim(m, st, seed), (sim) => new GiuNhipView(sim), (sim, st) => new DieuDo(sim, st));
