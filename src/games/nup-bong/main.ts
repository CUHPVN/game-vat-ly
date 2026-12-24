import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { NupBongSim } from './sim';
import { NupBongView } from './view';

mount(GAMES['nup-bong'], (m, st, seed) => new NupBongSim(m, st, seed), (sim) => new NupBongView(sim));
