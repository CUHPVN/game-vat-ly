import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ChaiHatSim } from './sim';
import { ChaiHatView } from './view';

mount(GAMES['chai-hat'], GUIDE, (m, st, seed) => new ChaiHatSim(m, st, seed), (sim) => new ChaiHatView(sim));
