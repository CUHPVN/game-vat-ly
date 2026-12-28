import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CauTuSim } from './sim';
import { CauTuView } from './view';

mount(GAMES['cau-tu'], GUIDE, (m, st, seed) => new CauTuSim(m, st, seed), (sim) => new CauTuView(sim));
