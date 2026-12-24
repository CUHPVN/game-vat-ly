import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { SanAnhSim } from './sim';
import { SanAnhView } from './view';

mount(GAMES['san-anh'], (m, st, seed) => new SanAnhSim(m, st, seed), (sim) => new SanAnhView(sim));
