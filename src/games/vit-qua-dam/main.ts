import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { VitSim } from './sim';
import { VitView } from './view';

mount(GAMES['vit-qua-dam'], GUIDE, (m, st, seed) => new VitSim(m, st, seed), (sim) => new VitView(sim));
