import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { LuotSongSim } from './sim';
import { TOUR } from './tour';
import { LuotSongView } from './view';

mount(GAMES['luot-song'], GUIDE, TOUR, (m, st, seed) => new LuotSongSim(m, st, seed), (sim) => new LuotSongView(sim));
