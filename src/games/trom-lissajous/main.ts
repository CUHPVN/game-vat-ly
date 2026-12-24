import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { LissajousSim } from './sim';
import { LissajousView } from './view';

mount(GAMES['trom-lissajous'], (m, st, seed) => new LissajousSim(m, st, seed), (sim) => new LissajousView(sim));
