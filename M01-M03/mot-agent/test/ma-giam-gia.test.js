import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apDungMa } from '../src/ma-giam-gia.js';

const LUC = new Date('2026-01-15T10:00:00.000Z');
const phanTram = (them) => ({ loai: 'phan_tram', giaTri: 10, ...them });
const soTien = (them) => ({ loai: 'so_tien', giaTri: 30000, ...them });

test('ma null thì không giảm', () => {
  assert.deepEqual(apDungMa(100000, null, LUC), { giam: 0, conLai: 100000 });
});

test('giảm theo phần trăm và theo số tiền', () => {
  assert.deepEqual(apDungMa(100000, phanTram(), LUC), { giam: 10000, conLai: 90000 });
  assert.deepEqual(apDungMa(100000, soTien(), LUC), { giam: 30000, conLai: 70000 });
});

test('phần trăm làm tròn xuống', () => {
  assert.deepEqual(apDungMa(99999, phanTram(), LUC), { giam: 9999, conLai: 90000 });
});

test('toiThieu: nhỏ hơn thì không giảm, bằng thì được giảm', () => {
  const ma = soTien({ toiThieu: 100000 });
  assert.equal(apDungMa(99999, ma, LUC).giam, 0);
  assert.equal(apDungMa(100000, ma, LUC).giam, 30000);
});

test('hetHan: đúng thời điểm còn dùng được, sau 1 ms thì không', () => {
  const ma = soTien({ hetHan: LUC.toISOString() });
  assert.equal(apDungMa(100000, ma, LUC).giam, 30000);
  assert.equal(apDungMa(100000, ma, new Date(LUC.getTime() + 1)).giam, 0);
});

test('hetHan có múi giờ được so theo thời điểm', () => {
  const ma = soTien({ hetHan: '2026-01-15T17:00:00+07:00' });
  assert.equal(apDungMa(100000, ma, LUC).giam, 30000);
  assert.equal(apDungMa(100000, ma, new Date(LUC.getTime() + 1)).giam, 0);
});

test('hetHan không đọc được thì không giảm', () => {
  assert.equal(apDungMa(100000, soTien({ hetHan: 'abc' }), LUC).giam, 0);
});

test('toiDa chặn cả hai loại, kể cả toiDa bằng 0', () => {
  assert.equal(apDungMa(100000, phanTram({ toiDa: 5000 }), LUC).giam, 5000);
  assert.equal(apDungMa(100000, soTien({ toiDa: 5000 }), LUC).giam, 5000);
  assert.equal(apDungMa(100000, soTien({ toiDa: 0 }), LUC).giam, 0);
});

test('tiền giảm không vượt quá tong', () => {
  assert.deepEqual(apDungMa(20000, soTien(), LUC), { giam: 20000, conLai: 0 });
  assert.deepEqual(apDungMa(20000, phanTram({ giaTri: 150 }), LUC), { giam: 20000, conLai: 0 });
  assert.deepEqual(apDungMa(0, soTien(), LUC), { giam: 0, conLai: 0 });
});

test('tong sai thì ném TypeError, kể cả khi ma null', () => {
  for (const tong of [-1, 1.5, NaN, Infinity, '100', null, undefined]) {
    assert.throws(() => apDungMa(tong, null, LUC), TypeError);
    assert.throws(() => apDungMa(tong, soTien(), LUC), TypeError);
  }
});

test('loai lạ thì ném TypeError, kể cả khi mã hết hạn hoặc chưa đủ toiThieu', () => {
  assert.throws(() => apDungMa(100000, { loai: 'khac', giaTri: 1 }, LUC), TypeError);
  assert.throws(() => apDungMa(100000, { giaTri: 1 }, LUC), TypeError);
  assert.throws(() => apDungMa(1, { loai: 'khac', giaTri: 1, toiThieu: 100 }, LUC), TypeError);
  assert.throws(
    () => apDungMa(1, { loai: 'khac', giaTri: 1, hetHan: '2020-01-01T00:00:00Z' }, LUC),
    TypeError,
  );
});
