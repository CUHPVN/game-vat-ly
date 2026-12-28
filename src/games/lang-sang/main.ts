import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { LangSangSim } from './sim';
import { LangSangView } from './view';

mount(GAMES['lang-sang'], GUIDE, (m, st, seed) => new LangSangSim(m, st, seed), (sim) => new LangSangView(sim));
