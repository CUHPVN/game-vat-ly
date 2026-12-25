import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { TruyNaSim } from './sim';
import { TruyNaView } from './view';

mount(GAMES['truy-na'], (m, st, seed) => new TruyNaSim(m, st, seed), (sim) => new TruyNaView(sim));
