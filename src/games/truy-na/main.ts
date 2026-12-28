import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TruyNaSim } from './sim';
import { TruyNaView } from './view';

mount(GAMES['truy-na'], GUIDE, (m, st, seed) => new TruyNaSim(m, st, seed), (sim) => new TruyNaView(sim));
