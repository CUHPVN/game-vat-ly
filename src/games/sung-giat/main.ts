import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { SungGiatSim } from './sim';
import { SungGiatView } from './view';

mount(GAMES['sung-giat'], (m, st, seed) => new SungGiatSim(m, st, seed), (sim) => new SungGiatView(sim));
