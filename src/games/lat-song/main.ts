import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { LatSongSim } from './sim';
import { LatSongView } from './view';

mount(GAMES['lat-song'], (m, st, seed) => new LatSongSim(m, st, seed), (sim) => new LatSongView(sim));
