import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { PhuSongSim } from './sim';
import { TOUR } from './tour';
import { PhuSongView } from './view';

mount(GAMES['phu-song'], GUIDE, TOUR, (m, st, seed) => new PhuSongSim(m, st, seed), (sim) => new PhuSongView(sim));
