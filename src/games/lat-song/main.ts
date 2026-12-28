import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { LatSongSim } from './sim';
import { TOUR } from './tour';
import { LatSongView } from './view';

mount(GAMES['lat-song'], GUIDE, TOUR, (m, st, seed) => new LatSongSim(m, st, seed), (sim) => new LatSongView(sim));
