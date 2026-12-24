import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { TramBienApSim } from './sim';
import { TramBienApView } from './view';

mount(GAMES['tram-bien-ap'], (m, st, seed) => new TramBienApSim(m, st, seed), (sim) => new TramBienApView(sim));
