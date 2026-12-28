import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { LissajousSim } from './sim';
import { TOUR } from './tour';
import { LissajousView } from './view';

mount(GAMES['trom-lissajous'], GUIDE, TOUR, (m, st, seed) => new LissajousSim(m, st, seed), (sim) => new LissajousView(sim));
