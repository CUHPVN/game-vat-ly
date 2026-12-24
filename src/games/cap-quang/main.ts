import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { CapQuangSim } from './sim';
import { CapQuangView } from './view';

mount(GAMES['cap-quang'], (m, st, seed) => new CapQuangSim(m, st, seed), (sim) => new CapQuangView(sim));
