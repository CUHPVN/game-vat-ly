import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { BanTho } from './campaign';
import { XepMachSim } from './sim';
import { TOUR } from './tour';
import { XepMachView } from './view';

mount(GAMES['xep-mach'], GUIDE, TOUR, (m, st, seed) => new XepMachSim(m, st, seed), (sim) => new XepMachView(sim), (sim, st) => new BanTho(sim, st));
