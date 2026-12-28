import controra from './controra.js'; import ruzzola from './ruzzola.js'; import lido from './lido.js'; import lume from './lume.js'; import nebbia from './nebbia.js';
import tovaglia from './tovaglia.js'; import flipper from './flipper.js';
import { CUISINE } from '../cuisine.js'; import { GALETTE } from './galettes/index.js';
export const STYLES = CUISINE === 'galette' ? GALETTE : [controra, ruzzola, lido, lume, nebbia, tovaglia, flipper];
