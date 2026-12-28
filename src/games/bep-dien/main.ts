import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BepDienSim } from './sim';
import { BepDienView } from './view';

mount(GAMES['bep-dien'], GUIDE, (m, st, seed) => new BepDienSim(m, st, seed), (sim) => new BepDienView(sim));
