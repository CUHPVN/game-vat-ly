import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { TruyNaSim } from './sim';
import { TOUR } from './tour';
import { TruyNaView } from './view';

mount(GAMES['truy-na'], GUIDE, TOUR, (m, st, seed) => new TruyNaSim(m, st, seed), (sim) => new TruyNaView(sim));
