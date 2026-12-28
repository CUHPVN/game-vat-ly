import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { CauCaSim } from './sim';
import { CauCaView } from './view';

mount(GAMES['cau-ca'], GUIDE, (m, st, seed) => new CauCaSim(m, st, seed), (sim) => new CauCaView(sim));
