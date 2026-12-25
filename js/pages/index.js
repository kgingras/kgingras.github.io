// The running order of the book. To add a page: copy _template.js, import it here and put it in the list.
import graduation from './graduation.js';
import nng from './nng.js';
import mechsim from './mechsim.js';
import acquisition from './acquisition.js';
import adp from './adp.js';
import axion from './axion.js';
import milestones from './milestones.js';
import ending from './ending.js';

export const PAGES = [graduation, nng, mechsim, acquisition, adp, axion, milestones, ending];

export const COVER = {
  title: ['Keith', 'Gingras'],
  subtitle: 'Software engineer',
  foot: '2016 to today',
};

export { ME } from './me.js';
