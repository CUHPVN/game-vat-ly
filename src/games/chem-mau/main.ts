import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { GUIDE } from './guide';
import { ChemMauSim } from './sim';
import { ChemMauView } from './view';

mount(GAMES['chem-mau'], GUIDE, (m, st, seed) => new ChemMauSim(m, st, seed), (sim) => new ChemMauView(sim));
