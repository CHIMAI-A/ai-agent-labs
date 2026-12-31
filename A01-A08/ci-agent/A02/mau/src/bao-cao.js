import { calc } from './gia.js';

export const doanhThu = (cacDon) => cacDon.reduce((t, don) => t + calc(don), 0);
