import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BepDienSim } from './sim';
import { TOUR } from './tour';
import { BepDienView } from './view';

mount(GAMES['bep-dien'], GUIDE, TOUR, (m, st, seed) => new BepDienSim(m, st, seed), (sim) => new BepDienView(sim));
