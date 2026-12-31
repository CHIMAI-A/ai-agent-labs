import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { boNho } from './bo-nho.js';
const dir = mkdtempSync(join(tmpdir(), 'nho-'));

test('Bộ nhớ: cập nhật đè, có nguồn và ngày, mỗi người một vùng', () => {
  const a = boNho(dir, 'an');
  assert.equal(a.nho({ topic: 'ngôn ngữ', fact: 'thích tiếng Anh', source: 'chat' }, new Date('2026-12-01')).action, 'created');
  assert.equal(a.nho({ topic: 'ngôn ngữ', fact: 'thích tiếng Việt', source: 'chat' }, new Date('2026-12-31')).action, 'updated');
  assert.deepEqual(a.tim('ngôn ngữ'), [{ topic: 'ngôn ngữ', fact: 'thích tiếng Việt', source: 'chat', date: '2026-12-31' }]);
  assert.deepEqual(boNho(dir, 'binh').tim('ngôn ngữ'), []);
  assert.equal(a.quen('ngôn ngữ'), true);
  assert.deepEqual(a.tim(''), []);
});
test('Bộ nhớ: không lưu bí mật, không nhận thiếu nguồn, không nhận userId lạ', () => {
  const a = boNho(dir, 'an');
  for (const fact of ['mật khẩu là abc123', 'api_key=xyz', 'dùng ghp_abcdefghijkl']) assert.equal(a.nho({ topic: 'x', fact, source: 'chat' }).is_error, true, fact);
  assert.equal(a.nho({ topic: 'x', fact: 'y' }).is_error, true);
  assert.throws(() => boNho(dir, '../binh'));
});
