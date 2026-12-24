// Block worlds: build a base a day, five to a world, then fly on.

import { home } from './home.js';
import { backdrop } from './backdrop.js';
import { finish, reward } from './ending.js';
import { collection } from './collection.js';

export default {
  id: 'blocks',
  name: 'Block worlds',
  story: 'space',
  css: new URL('./theme.css', import.meta.url).href,
  home,
  backdrop,
  reward,
  finish,
  collection,
};
