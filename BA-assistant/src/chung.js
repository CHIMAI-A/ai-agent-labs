// Phần dùng chung: ghi vết, tìm tài liệu, kiểm trích dẫn, gọi model.
import { randomBytes } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { claudeQuaFile, goiModel, nganSach } from './goi.js';

export const goc = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
export const docFile = (p) => readFileSync(goc(p), 'utf8');
export const ghiFile = (p, chu) => { mkdirSync(dirname(goc(p)), { recursive: true }); writeFileSync(goc(p), typeof chu === 'string' ? chu : `${JSON.stringify(chu, null, 1)}\n`); };
export const chuan = (s) => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
/** Câu trích có nằm nguyên văn trong văn bản không. Chốt chính để chặn thông tin tự nghĩ ra. */
export const coTrong = (trich, vanBan) => chuan(trich).length > 1 && chuan(vanBan).includes(chuan(trich));
/** Các số trong một đoạn chữ, 1.000.000 và 1000000 được coi là một. */
export const cacSo = (s) => (String(s).match(/\d[\d.,]*\d|\d/g) ?? []).map((x) => x.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'));

/** Mỗi lần chạy có một run_id. Mỗi dòng log có giờ và số ms từ lúc bắt đầu. */
export function moVet(file, { ten, dauVao, them = false } = {}) {
  const run_id = randomBytes(4).toString('hex'), t0 = Date.now();
  if (file) { mkdirSync(dirname(goc(file)), { recursive: true }); if (!them) writeFileSync(goc(file), ''); }
  const dong = [];
  const ghi = (e) => { const x = { run_id, t_ms: Date.now() - t0, ...e }; dong.push(x); if (file) appendFileSync(goc(file), `${JSON.stringify(x)}\n`); };
  ghi({ event: 'bat_dau', luc: new Date().toISOString(), ten, dau_vao: dauVao });
  return { run_id, ghi, dong };
}
/** Gom thứ cần cho một lần chạy: model, ngân sách, nơi ghi vết. */
export const moiTruong = (llm, vet, { tong = 80_000, usd = 1, ...han } = {}) => {
  const ns = nganSach(tong, { usd, model: 'claude-sonnet-5-6' });
  return { ns, ghi: vet.ghi, goi: (q) => goiModel(llm, q, { ns, ghi: vet.ghi, timeoutMs: 600_000, backoffMs: 200, ...han }) };
};
/** Chưa có API key: một phiên Claude khác đọc request và trả lời qua file trong chay/hop/. */
export const quaFile = (hop = (vai) => vai) => claudeQuaFile(goc('chay/hop'), hop);

function docTaiLieu(duAn) {
  return readdirSync(goc(`tai-lieu/${duAn}`)).filter((f) => f.endsWith('.md')).flatMap((f) => {
    const s = docFile(`tai-lieu/${duAn}/${f}`);
    const dau = Object.fromEntries([...s.split('---')[1].matchAll(/^(\w+): (.+)$/gm)].map((m) => [m[1], m[2]]));
    const ten = s.match(/^# (.+)$/m)[1];
    return s.split(/^## /m).slice(1).map((d, i) => ({ id: `${duAn}/${f.replace('.md', '')}#${i + 1}`, ten, ngay: dau.ngay, het_han: Boolean(dau.thay_the_boi), noi_dung: d.trim().replace('\n', ': ') }));
  });
}
const tu = (s) => chuan(s).match(/[\p{L}\p{N}]+/gu) ?? [];
/** Chỉ tìm trong đúng một dự án. Tài liệu đã bị thay thế thì bỏ, trừ khi cố ý lấy cả. */
export function tim(duAn, cau, { k = 3, caHetHan = false } = {}) {
  const ds = docTaiLieu(duAn).filter((d) => caHetHan || !d.het_han);
  const co = ds.map((d) => new Set(tu(`${d.ten} ${d.noi_dung}`)));
  const q = [...new Set(tu(cau))];
  return ds.map((d, i) => ({ d, diem: q.reduce((s, t) => s + (co[i].has(t) ? Math.log(1 + ds.length / co.filter((c) => c.has(t)).length) : 0), 0) }))
    .filter((x) => x.diem > 1).sort((a, b) => b.diem - a.diem).slice(0, k).map(({ d: { het_han, ...d } }) => d);
}
export const taiLieu = docTaiLieu;

/** Kiểm khuôn rất gọn: { a: 'string', b: 'array', c: ['x', 'y'] }. Trả về chuỗi lỗi hoặc null. */
export function kiemKhuon(d, khuon) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return 'KHONG_PHAI_OBJECT';
  for (const [k, loai] of Object.entries(khuon)) {
    const v = d[k];
    const dung = Array.isArray(loai) ? loai.includes(v) : loai === 'array' ? Array.isArray(v) : loai === 'any' ? k in d : typeof v === loai;
    if (!dung) return `SAI_TRUONG_${k}`;
  }
  return null;
}
