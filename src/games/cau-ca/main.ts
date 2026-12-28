import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CauCaSim } from './sim';
import { TOUR } from './tour';
import { CauCaView } from './view';

mount(GAMES['cau-ca'], GUIDE, TOUR, (m, st, seed) => new CauCaSim(m, st, seed), (sim) => new CauCaView(sim));
