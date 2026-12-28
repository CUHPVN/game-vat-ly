import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { QuyDaoSim } from './sim';
import { TOUR } from './tour';
import { QuyDaoView } from './view';

mount(GAMES['quy-dao'], GUIDE, TOUR, (m, st, seed) => new QuyDaoSim(m, st, seed), (sim) => new QuyDaoView(sim));
