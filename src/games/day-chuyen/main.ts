import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { NhaMay } from './campaign';
import { DayChuyenSim } from './sim';
import { TOUR } from './tour';
import { DayChuyenView } from './view';

mount(GAMES['day-chuyen'], GUIDE, TOUR, (m, st, seed) => new DayChuyenSim(m, st, seed), (sim) => new DayChuyenView(sim), (sim, st) => new NhaMay(sim, st));
