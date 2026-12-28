import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { NhaMay } from './campaign';
import { DayChuyenSim } from './sim';
import { DayChuyenView } from './view';

mount(GAMES['day-chuyen'], GUIDE, (m, st, seed) => new DayChuyenSim(m, st, seed), (sim) => new DayChuyenView(sim), (sim, st) => new NhaMay(sim, st));
