import { mount } from '../../shell/mount';
import { GAMES } from '../registry';
import { ChemMauSim } from './sim';
import { ChemMauView } from './view';

mount(GAMES['chem-mau'], (m, st, seed) => new ChemMauSim(m, st, seed), (sim) => new ChemMauView(sim));
