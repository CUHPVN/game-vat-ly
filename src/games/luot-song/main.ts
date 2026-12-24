import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { LuotSongSim } from './sim';
import { LuotSongView } from './view';

mount(GAMES['luot-song'], (m, st, seed) => new LuotSongSim(m, st, seed), (sim) => new LuotSongView(sim));
