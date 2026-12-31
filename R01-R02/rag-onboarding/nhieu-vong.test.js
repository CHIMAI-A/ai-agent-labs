// Test luật dừng bằng model giả.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hoiNhieuVong } from './src/nhieu-vong.js';
const doan = (id) => ({ id, title: 't', section: 's', date: '2026-01-01', text: `nội dung ${id}` });
const llm = (xem, n = 1) => { let i = 0; return async ({ vai }) => (vai === 'tach' ? { subs: Array.from({ length: n }, (_, k) => ({ q: `q${k}`, query: `k${k}` })) } : vai === 'xem' ? xem(i++) : { quotes: [], answer: 'x' }); };

test('Hai đoạn cùng một file chỉ là một nguồn, đủ hai file thì dừng', async () => {
  const r = await hoiNhieuVong('?', { tim: (q) => (q === 'k0' ? [doan('a#1'), doan('a#2')] : [doan('b#1')]), llm: llm((i) => ({ subs: [{ i: 0, supports: i ? ['a#1', 'b#1'] : ['a#1', 'a#2'], next_query: 'khác' }] })) });
  assert.deepEqual([r.stop_reason, r.searches, r.subs[0].sources], ['enough_sources', 2, ['a', 'b']]);
});
test('Hết ngân sách tìm thì dừng, id bịa không được tính', async () => {
  const r = await hoiNhieuVong('?', { han: { maxSearches: 3 }, tim: () => [doan('a#1')], llm: llm((i) => ({ subs: [{ i: 0, supports: ['a#1', 'bia#1'], next_query: `từ ${i}` }] })) });
  assert.deepEqual([r.stop_reason, r.searches, r.subs[0].sources, r.subs[0].enough], ['budget_spent', 3, ['a'], false]);
});
test('Model bỏ cuộc sớm thì code tìm thêm bằng chính câu hỏi, sau đó mới dừng', async () => {
  const r = await hoiNhieuVong('?', { tim: () => [doan('a#1')], llm: llm(() => ({ subs: [{ i: 0, supports: ['a#1'], next_query: 'k0' }] })) });
  assert.deepEqual([r.stop_reason, r.searches], ['no_new_query', 2]);
});
test('Nhiều câu hỏi con không vượt ngân sách chung', async () => {
  const r = await hoiNhieuVong('?', { han: { maxSearches: 2 }, tim: () => [], llm: llm(() => ({ subs: [] }), 4) });
  assert.deepEqual([r.stop_reason, r.searches], ['budget_spent', 2]);
});
