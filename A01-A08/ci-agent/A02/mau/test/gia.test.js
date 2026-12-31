import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doanhThu } from '../src/bao-cao.js';
import { hoaDon } from '../src/hoa-don.js';

const don = [{ gia: 10, soLuong: 2 }, { gia: 5, soLuong: 1 }];
test('hoá đơn', () => assert.deepEqual(hoaDon(don), { soMon: 2, tong: 25 }));
test('doanh thu', () => assert.equal(doanhThu([don, don]), 50));
