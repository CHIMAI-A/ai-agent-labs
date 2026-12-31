import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xuatCsv } from '../src/xuat-csv.js';

const o = (giaTri) => xuatCsv(['a'], [{ a: giaTri }]).slice('a\r\n'.length);

test('dòng đầu là tên cột, cách nhau bằng CRLF, không xuống dòng ở cuối', () => {
  const dong = [{ ten: 'Bút', gia: 5000 }, { gia: 7000, ten: 'Vở', thua: 'x' }];
  assert.equal(xuatCsv(['ten', 'gia'], dong), 'ten,gia\r\nBút,5000\r\nVở,7000');
});

test('không có dòng nào thì chỉ có tên cột', () => {
  assert.equal(xuatCsv(['ten', 'gia'], []), 'ten,gia');
});

test('ô có ký tự đặc biệt thì bọc nháy kép', () => {
  assert.equal(o('a,b'), '"a,b"');
  assert.equal(o('a"b'), '"a""b"');
  assert.equal(o('a\nb'), '"a\nb"');
  assert.equal(o('a\rb'), '"a\rb"');
  assert.equal(o('a b'), 'a b');
});

test('null, undefined, thiếu khoá thành ô rỗng', () => {
  assert.equal(xuatCsv(['a', 'b', 'c'], [{ a: null, b: undefined }]), 'a,b,c\r\n,,');
});

test('số 0 và false vẫn in ra', () => {
  assert.equal(o(0), '0');
  assert.equal(o(false), 'false');
});

test("chuỗi giống công thức thì thêm ' ở đầu", () => {
  for (const dau of ['=', '+', '-', '@']) assert.equal(o(`${dau}1`), `'${dau}1`);
  assert.equal(o('a=1'), 'a=1');
});

test('số âm kiểu number giữ nguyên, chuỗi số âm thì thêm dấu nháy', () => {
  assert.equal(o(-5), '-5');
  assert.equal(o('-5'), "'-5");
});

test('vừa giống công thức vừa có ký tự đặc biệt', () => {
  assert.equal(o('=A1,"x"'), `"'=A1,""x"""`);
});

test('tên cột cũng theo luật của ô', () => {
  assert.equal(xuatCsv(['a,b', '=c'], []), `"a,b",'=c`);
});
