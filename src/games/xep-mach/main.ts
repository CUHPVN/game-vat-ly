import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { XepMachSim } from './sim';
import { XepMachView } from './view';

mount(GAMES['xep-mach'], (m, st, seed) => new XepMachSim(m, st, seed), (sim) => new XepMachView(sim));
