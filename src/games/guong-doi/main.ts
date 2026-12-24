import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GuongDoiSim } from './sim';
import { GuongDoiView } from './view';

mount(GAMES['guong-doi'], (m, st, seed) => new GuongDoiSim(m, st, seed), (sim) => new GuongDoiView(sim));
