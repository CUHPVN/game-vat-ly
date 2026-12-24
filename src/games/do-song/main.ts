import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { DoSongSim } from './sim';
import { DoSongView } from './view';

mount(GAMES['do-song'], (m, st, seed) => new DoSongSim(m, st, seed), (sim) => new DoSongView(sim));
