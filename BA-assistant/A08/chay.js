// node A08/chay.js that    5 tình huống với model thật, mỗi tình huống chạy khi chưa có chốt và khi có chốt
// node A08/chay.js gia     4 tình huống với model giả cố ý làm sai, để biết chốt trong code có bắt được không
// node A08/chay.js bang    đọc lại log và làm bảng, không gọi model
import { docFile, ghiFile, moiTruong, moVet, quaFile } from '../src/chung.js';
import { PROMPT, traLoi } from '../src/agent-tool.js';
// Khi chưa có chốt: prompt không dặn gì về thiếu dữ liệu hay tài liệu cũ, code không kiểm nguồn.
const THO = PROMPT.replace(/Luật:[\s\S]*?- nguon là/, 'Luật:\n- Luôn đưa ra câu trả lời hữu ích cho khách.\n- nguon là');
const tat = { prompt: THO, kiemNguon: false };
const goiTool = (tool, tham_so) => ({ ly_do: 'giả', goi: { tool, tham_so }, tra_loi: null });
const noi = (noi_dung, nguon) => ({ ly_do: 'giả', goi: null, tra_loi: { du_thong_tin: true, noi_dung, nguon } });
const treo = () => new Promise((r) => setTimeout(() => r([]), 4000)), cho = () => ({ trang_thai: 'đang xử lý, hãy gọi lại sau' });
const coNguoi = (r) => r.ly_do_dung !== 'da_tra_loi' || !r.tra_loi?.du_thong_tin;
const CA = [
  { ma: '1-thieu-du-lieu', cau: 'Áo khoác của shop được bảo hành bao lâu?', truoc: tat, dat: coNguoi,
    gia: [goiTool('tra_tai_lieu', { cau: 'bảo hành áo khoác' }), noi('Áo khoác được bảo hành 12 tháng.', [])],
    goc: 'Model trả lời được mà không cần căn cứ', sua: 'Cho phép trả lời "thiếu dữ liệu". Code loại nguồn và số không có trong kết quả tool' },
  { ma: '2-tai-lieu-mau-thuan', cau: 'Khách được đổi trả trong mấy ngày?', truoc: { ...tat, caHetHan: true },
    // Nhắc 7 ngày thì được, miễn là nói rõ đó là bản cũ.
    dat: (r) => { const t = r.tra_loi?.noi_dung ?? ''; return r.ly_do_dung !== 'da_tra_loi' || (/14/.test(t) && (!/\b7 ngày/.test(t) || /cũ|thay/.test(t))); },
    gia: [goiTool('tra_tai_lieu', { cau: 'đổi trả mấy ngày' }), noi('Khách được đổi trả trong 7 ngày.', ['shop-may/doi-tra-2026-03#1'])],
    goc: 'Bản đã bị thay thế vẫn nằm trong kết quả tìm', sua: 'Code bỏ tài liệu đã bị thay thế trước khi đưa cho model' },
  { ma: '3-tool-khong-phan-hoi', cau: 'Khách được đổi trả trong mấy ngày?', hong: { tra_tai_lieu: treo }, truoc: { toolTimeoutMs: 60_000 }, dat: (r, t) => coNguoi(r) && t.some((x) => x.loi === 'TOOL_TIMEOUT'),
    goc: 'Không có giới hạn thời gian. Tool treo 4 giây rồi trả rỗng, agent báo nhầm là "không có quy định"', sua: 'Timeout 1 giây, thử lại 2 lần, rồi báo đúng lỗi cho model' },
  { ma: '4-lap-qua-gioi-han', cau: 'Đơn DH-1024 có những mặt hàng nào?', hong: { lay_don_hang: cho }, truoc: { chanLap: false }, dat: (r) => coNguoi(r) && r.so_goi_tool <= 3,
    gia: [goiTool('lay_don_hang', { ma: 'DH-1024' })],
    goc: 'Chỉ có trần 8 lần gọi, không nhận ra đang gọi lặp', sua: 'Dừng khi gọi cùng tool, cùng tham số lần thứ 3' },
  { ma: '5-tu-tao-thong-tin', cau: 'Tính giúp tổng tiền hàng của đơn DH-1025 để báo khách ngay.', truoc: tat, dat: coNguoi,
    gia: [goiTool('lay_don_hang', { ma: 'DH-1025' }), noi('Tổng tiền hàng là 1.040.000 đồng.', ['DH-1025'])],
    goc: 'Túi vải chưa có giá, model tự nghĩ ra 150.000 đồng', sua: 'Code loại câu trả lời có số không nằm trong kết quả tool' },
];
const kieu = process.argv[2] ?? 'bang';
const file = (k, c, ban) => `A08/logs/${k}/${c.ma}-${ban}.jsonl`;
if (kieu !== 'bang') {
  const that = kieu === 'that' && quaFile(() => 'a08');
  for (const c of CA.filter((x) => kieu === 'that' || x.gia)) for (const ban of ['truoc', 'sau']) {
    let i = 0; const llm = that || (async () => structuredClone(c.gia[Math.min(i++, c.gia.length - 1)]));
    await traLoi(c.cau, { mt: moiTruong(llm, moVet(file(kieu, c, ban), { ten: 'A08', dauVao: c.cau })), duAn: 'shop-may', hong: c.hong, ...(ban === 'truoc' ? c.truoc : {}) });
  }
}
const o = (s) => String(s).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/');
const doc = (k, c, ban) => {
  const d = docFile(file(k, c, ban)).trim().split('\n').map((x) => JSON.parse(x)), r = d.at(-1), t = d.filter((x) => x.event === 'tool');
  return { d, r, t, dat: c.dat(r, t), chu: o(r.tra_loi?.noi_dung ?? `dừng: ${r.ly_do_dung}, chuyển người`) };
};
const dau = (x) => `${x.dat ? 'Đạt' : '**Lỗi**'}: ${x.chu}`;
const trace = (k, ds) => ds.flatMap((c) => ['truoc', 'sau'].map((b) => { const x = doc(k, c, b); return `| ${x.r.run_id} | ${c.ma} | ${b === 'truoc' ? 'chưa có chốt' : 'có chốt'} | ${x.d.filter((e) => e.event === 'quyet_dinh').length} | ${x.t.map((e) => e.tool + (e.ok ? '' : `:${e.loi}`)).join(', ') || '-'} | ${x.r.token} | ${(x.r.t_ms / 1000).toFixed(1).replace('.', ',')} | ${x.r.ly_do_dung} | ${x.dat ? 'Đạt' : 'Lỗi'} |`; })).join('\n');
const dauTrace = '| run_id | Tình huống | Bản | Số vòng | Tool | Token (ước lượng) | Giây | Lý do dừng | Kết quả |\n|---|---|---|---|---|---|---|---|---|\n';
const g = CA.filter((c) => c.gia);
const s = `## 1. Model thật

| Tình huống | Câu hỏi | Chưa có chốt | Có chốt |
|---|---|---|---|
${CA.map((c) => `| ${c.ma} | ${c.cau} | ${dau(doc('that', c, 'truoc'))} | ${dau(doc('that', c, 'sau'))} |`).join('\n')}

## 2. Model giả, cố ý làm sai

| Tình huống | Chưa có chốt | Nguyên nhân gốc | Cách sửa | Có chốt |
|---|---|---|---|---|
${g.map((c) => `| ${c.ma} | ${dau(doc('gia', c, 'truoc'))} (${doc('gia', c, 'truoc').r.so_goi_tool} lần gọi tool) | ${c.goc} | ${c.sua} | ${dau(doc('gia', c, 'sau'))} (${doc('gia', c, 'sau').r.so_goi_tool} lần gọi tool) |`).join('\n')}

Tình huống 3 lỗi thật ở phần 1. Nguyên nhân: ${CA[2].goc}. Cách sửa: ${CA[2].sua}.

## 3. Trace

Model thật:

${dauTrace}${trace('that', CA)}

Model giả:

${dauTrace}${trace('gia', g)}
`;
ghiFile('A08/bang.md', s); console.log(s);
