import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DayChuyenSim } from './sim';
import { DayChuyenView } from './view';

mount(GAMES['day-chuyen'], (m, st, seed) => new DayChuyenSim(m, st, seed), (sim) => new DayChuyenView(sim));
