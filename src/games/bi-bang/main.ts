import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BiBangSim } from './sim';
import { BiBangView } from './view';

mount(GAMES['bi-bang'], GUIDE, (m, st, seed) => new BiBangSim(m, st, seed), (sim) => new BiBangView(sim));
