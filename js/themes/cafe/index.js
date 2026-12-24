// The animal cafe. Every activity is one customer, and the regulars page
// fills up as more animals drop in. See docs/APP_SPEC.md, "Theme interface".
import home from './scenes/home.js';
import backdrop from './scenes/backdrop.js';
import reward from './scenes/reward.js';
import finish from './scenes/finish.js';
import collection from './scenes/collection.js';

export default {
  id: 'cafe',
  name: 'Animal café',
  story: 'cafe',
  css: new URL('./theme.css', import.meta.url).href,
  home,
  backdrop,
  reward,
  finish,
  collection,
};
