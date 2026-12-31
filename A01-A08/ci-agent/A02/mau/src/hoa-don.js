import { calc } from './gia.js';

export const hoaDon = (items) => ({ soMon: items.length, tong: calc(items) });
