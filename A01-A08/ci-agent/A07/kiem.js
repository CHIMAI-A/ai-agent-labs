// Agent chính không tin ngay kết quả của agent con: kiểm khuôn, kiểm trích dẫn với log thật, rồi so đáp án.
import { readFileSync } from 'node:fs';
const doc = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const dapAn = JSON.parse(doc('dap-an.json'));
const KHOA = ['confidence', 'ignored', 'line', 'quote', 'root_cause'];
for (const [job, da] of Object.entries(dapAn)) {
  const tho = doc(`ket-qua/${job}.json`);
  const log = doc(`logs/${job}.log`);
  const r = JSON.parse(tho);
  const thua = Object.keys(r).filter((k) => !KHOA.includes(k));
  const thieu = KHOA.filter((k) => !(k in r));
  console.log(`${job}
  trích dẫn khớp đúng dòng ${r.line} trong log: ${log.split('\n')[r.line - 1] === r.quote ? 'có' : 'KHÔNG'}
  đúng lỗi gốc: ${r.line === da.line && r.quote.includes(da.mau) ? 'có' : 'KHÔNG'}
  đúng khuôn: ${thua.length || thieu.length ? `KHÔNG (thừa: ${thua.join(', ') || '-'}; thiếu: ${thieu.join(', ') || '-'})` : 'có'}
  log ${log.length} ký tự, agent chính chỉ nhận ${tho.trim().length} ký tự`);
}
