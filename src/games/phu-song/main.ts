import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { PhuSongSim } from './sim';
import { PhuSongView } from './view';

mount(GAMES['phu-song'], (m, st, seed) => new PhuSongSim(m, st, seed), (sim) => new PhuSongView(sim));
