import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { ThaKeoSim } from './sim';
import { ThaKeoView } from './view';

mount(GAMES['tha-keo'], (m, st, seed) => new ThaKeoSim(m, st, seed), (sim) => new ThaKeoView(sim));
