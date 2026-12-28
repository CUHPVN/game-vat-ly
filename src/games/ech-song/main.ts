import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { EchSongSim } from './sim';
import { EchSongView } from './view';

mount(GAMES['ech-song'], GUIDE, (m, st, seed) => new EchSongSim(m, st, seed), (sim) => new EchSongView(sim));
