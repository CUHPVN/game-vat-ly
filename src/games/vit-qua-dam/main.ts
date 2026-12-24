import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { VitSim } from './sim';
import { VitView } from './view';

mount(GAMES['vit-qua-dam'], (m, st, seed) => new VitSim(m, st, seed), (sim) => new VitView(sim));
