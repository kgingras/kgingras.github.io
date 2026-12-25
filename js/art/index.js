// Every cutout the book can use, by name. Add a drawing to any file here and it is available to pages at once.
import * as nature from './nature.js';
import * as places from './places.js';
import * as vehicles from './vehicles.js';
import * as props from './props.js';

const all = { ...nature, ...places, ...vehicles, ...props };
export const ART = Object.fromEntries(Object.entries(all).filter(([, v]) => v && typeof v.draw === 'function'));
