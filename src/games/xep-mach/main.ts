import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BanTho } from './campaign';
import { XepMachSim } from './sim';
import { XepMachView } from './view';

mount(GAMES['xep-mach'], GUIDE, (m, st, seed) => new XepMachSim(m, st, seed), (sim) => new XepMachView(sim), (sim, st) => new BanTho(sim, st));
