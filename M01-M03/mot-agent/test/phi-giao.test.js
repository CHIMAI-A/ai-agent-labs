import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phiGiao } from '../src/phi-giao.js';

test('2000 gram đầu tính phí gốc theo vùng', () => {
  for (const gram of [0.5, 1, 2000]) {
    assert.equal(phiGiao({ gram, vung: 'noi_thanh', tong: 0 }), 20000);
    assert.equal(phiGiao({ gram, vung: 'ngoai_thanh', tong: 0 }), 35000);
  }
});

test('mỗi 500 gram tiếp theo thêm 5000, phần lẻ tròn lên', () => {
  const phi = (gram) => phiGiao({ gram, vung: 'noi_thanh', tong: 0 });
  assert.equal(phi(2000.5), 25000);
  assert.equal(phi(2001), 25000);
  assert.equal(phi(2500), 25000);
  assert.equal(phi(2501), 30000);
  assert.equal(phi(3000), 30000);
  assert.equal(phiGiao({ gram: 2501, vung: 'ngoai_thanh', tong: 0 }), 45000);
});

test('tong từ 500000: miễn phí nội thành, kể cả hàng nặng', () => {
  assert.equal(phiGiao({ gram: 1000, vung: 'noi_thanh', tong: 499999 }), 20000);
  assert.equal(phiGiao({ gram: 1000, vung: 'noi_thanh', tong: 500000 }), 0);
  assert.equal(phiGiao({ gram: 9000, vung: 'noi_thanh', tong: 500000 }), 0);
});

test('tong từ 500000: giảm 50% toàn bộ phí ngoại thành', () => {
  assert.equal(phiGiao({ gram: 1000, vung: 'ngoai_thanh', tong: 499999 }), 35000);
  assert.equal(phiGiao({ gram: 1000, vung: 'ngoai_thanh', tong: 500000 }), 17500);
  assert.equal(phiGiao({ gram: 2001, vung: 'ngoai_thanh', tong: 500000 }), 20000);
});

test('gram sai thì ném TypeError', () => {
  for (const gram of [0, -1, NaN, Infinity, '1000', null, undefined]) {
    assert.throws(() => phiGiao({ gram, vung: 'noi_thanh', tong: 0 }), TypeError);
  }
});

test('vung sai thì ném TypeError', () => {
  for (const vung of ['khac', '', 'toString', null, undefined]) {
    assert.throws(() => phiGiao({ gram: 1000, vung, tong: 0 }), TypeError);
  }
});
