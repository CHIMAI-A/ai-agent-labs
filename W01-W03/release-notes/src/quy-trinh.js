// Workflow cố định: đọc -> phân loại -> cổng 1 -> viết -> cổng 2 -> ba nhánh xem song song -> hoà giải -> cổng 3 -> người duyệt -> phát hành.
// Mỗi bước lưu trạng thái. Cổng không đạt thì dừng ngay tại bước đó, không chạy tiếp.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { goiModel, nganSach } from './goi.js';
import { heNhanh, HOA_GIAI, NHANH, PHAN_LOAI, VIET } from './prompt.js';

export class Dung extends Error { constructor(buoc, ly) { super(ly.join(' ')); Object.assign(this, { buoc, ly }); } }
const LOAI = ['feature', 'fix', 'performance', 'internal', 'unclear'];
const cong = (buoc, ly, ghi) => { ghi({ event: 'gate', step: buoc, ok: !ly.length, reasons: ly }); if (ly.length) throw new Dung(buoc, ly); };
const bam = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);

/** Router: đoán được bằng luật thì không gọi model. */
export function dinhTuyen({ title }) {
  const m = title.match(/^(\w+)(?:\([^)]*\))?(!)?:/);
  const type = { feat: 'feature', fix: 'fix', perf: 'performance', chore: 'internal', docs: 'internal', test: 'internal', refactor: 'internal', ci: 'internal' }[m?.[1]];
  return type ? { type, breaking: Boolean(m[2]), by: 'rule' } : null;
}

const CAM = /https?:\/\/(?!docs\.)|localhost|sk-ant|password|@\w+\.\w+/i;
// So nguyên con số, không so chuỗi con: "7" không khớp với "700". Chấp nhận hai cách viết khác: 5.000 là 5000, và 0,7 giây là 700 ms.
const cacSo = (chu) => (chu.match(/\d+([.,]\d+)*/g) ?? []).map((x) => Number(/^\d{1,3}([.,]\d{3})+$/.test(x) && !/^0/.test(x) ? x.replace(/[.,]/g, '') : x.replace(',', '.')));
const soLa = (chu, goc) => { const co = new Set(cacSo(goc)); const ms = new Set([...goc.matchAll(/(\d+) ?ms\b/g)].map((m) => Number(m[1]) / 1000)); return cacSo(chu).filter((x) => !co.has(x) && !ms.has(x)); };
export function loiNoiDung(notes, changes) {
  const can = changes.filter((c) => c.type !== 'internal').map((c) => c.id);
  const co = notes.map((n) => n.id);
  return [
    ...can.filter((i) => !co.includes(i)).map((i) => `Thiếu ${i}.`),
    ...co.filter((i, k) => !can.includes(i) || co.indexOf(i) !== k).map((i) => `${i} thừa, trùng hoặc là việc nội bộ.`),
    ...notes.filter((n) => CAM.test(n.text)).map((n) => `${n.id} có thông tin không nên công bố.`),
    ...notes.flatMap((n) => { const c = changes.find((x) => x.id === n.id); return c ? soLa(n.text, `${c.title} ${c.body}`).map((x) => `${n.id} có số ${x} không có trong thay đổi gốc.`) : []; }),
    ...changes.filter((c) => c.breaking).flatMap((c) => (notes.find((n) => n.id === c.id)?.section === 'breaking' ? [] : [`${c.id} phải nằm ở mục breaking.`])),
  ];
}

export async function chay(input, { llm, dir, ghi: g, ban, han = {} }) {
  const h = { timeoutMs: 60_000, nhanhTimeoutMs: 60_000, nganSachToken: 60_000, nganSachUsd: 0.5, maxOut: 1500, ...han };
  const run_id = bam([input, ban]); // cùng đầu vào và cùng phiên bản thì cùng một lần chạy
  const t0 = Date.now();
  const ghi = (e) => g({ run_id, t_ms: Date.now() - t0, ...e });
  mkdirSync(dir, { recursive: true });
  const f = join(dir, `${run_id}.json`);
  const st = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { run_id, version: input.version, ban, steps: {} };
  const ns = nganSach(h.nganSachToken, { usd: h.nganSachUsd });
  const goi = (v, timeoutMs = h.timeoutMs) => goiModel(llm, { maxOut: h.maxOut, ...v }, { ns, ghi, timeoutMs, backoffMs: h.backoffMs });
  const buoc = async (ten, viec) => { if (st.steps[ten]) { ghi({ event: 'step', step: ten, resumed: true }); return st.steps[ten]; } ghi({ event: 'step', step: ten }); st.steps[ten] = await viec(); writeFileSync(f, JSON.stringify(st, null, 1)); return st.steps[ten]; };
  const ket = (status, them = {}) => { ghi({ event: 'finish', status, ...them, tokens: ns.daDung, usd: ns.daDungUsd }); return { run_id, status, ...them, state: st }; };

  try {
    const changes = await buoc('phan_loai', async () => {
      const ra = input.changes.map((c) => ({ ...c, ...dinhTuyen(c) }));
      const mo = ra.filter((c) => !c.type);
      if (mo.length) {
        const d = await goi({ vai: 'phan_loai', system: PHAN_LOAI, user: `<changes>${JSON.stringify(mo.map(({ id, title, body }) => ({ id, title, body })))}</changes>`, kiem: (x) => (mo.every((c) => x?.items?.some((i) => i.id === c.id)) ? null : 'thiếu id') });
        for (const c of mo) { const i = d.items.find((x) => x.id === c.id); Object.assign(c, { type: LOAI.includes(i.type) ? i.type : 'unclear', breaking: false, by: 'model', why: i.why }); } // loại lạ rơi về nhánh unclear
      }
      ghi({ event: 'route', items: ra.map(({ id, type, breaking, by }) => ({ id, type, breaking, by })) });
      return ra;
    });
    cong('cong_1_du_thong_tin', [
      ...changes.filter((c) => c.type === 'unclear').map((c) => `${c.id} "${c.title}" không rõ ảnh hưởng gì tới người dùng, cần tác giả mô tả thêm.`),
      ...changes.filter((c) => c.breaking && !/migration:/i.test(c.body)).map((c) => `${c.id} phá vỡ tương thích nhưng chưa có cách chuyển đổi.`),
    ], ghi);

    const goc = `<changes>${JSON.stringify(changes.filter((c) => c.type !== 'internal').map(({ id, title, body, type, breaking }) => ({ id, title, body, type, breaking })))}</changes>`;
    const kiemNotes = (x) => (Array.isArray(x?.notes) && x.notes.every((n) => typeof n.text === 'string' && typeof n.id === 'string') ? null : 'notes sai khuôn');
    const nhap = await buoc('viet', async () => (await goi({ vai: 'viet', system: VIET[ban.prompt], user: goc, kiem: kiemNotes })).notes);
    cong('cong_2_noi_dung', loiNoiDung(nhap, changes), ghi);

    const xem = await buoc('ba_nhanh', async () => {
      const ten = Object.keys(NHANH);
      const kq = await Promise.allSettled(ten.map((k) => goi({ vai: k, system: heNhanh(k), user: `${goc}\n<notes>${JSON.stringify(nhap)}</notes>`, kiem: (x) => ([0, 1, 2].includes(x?.score) && Array.isArray(x.suggestions) ? null : 'nhánh sai khuôn') }, h.nhanhTimeoutMs)));
      const ra = Object.fromEntries(ten.map((k, i) => [k, kq[i].status === 'fulfilled' ? kq[i].value : { failed: kq[i].reason.code ?? 'UNKNOWN' }]));
      ghi({ event: 'branches', result: Object.fromEntries(ten.map((k) => [k, ra[k].failed ?? `điểm ${ra[k].score}, ${ra[k].suggestions.length} đề xuất`])) });
      return ra;
    });
    // Nhánh đúng và nhánh rủi ro là bắt buộc. Nhánh dễ đọc hỏng thì vẫn đi tiếp và ghi rõ.
    cong('cong_nhanh', ['dung', 'rui_ro'].filter((k) => xem[k].failed).map((k) => `Nhánh ${k} không có kết quả (${xem[k].failed}).`), ghi);

    const cuoi = await buoc('hoa_giai', async () => {
      const deXuat = Object.entries(xem).flatMap(([k, r]) => (r.suggestions ?? []).map((s) => ({ branch: k, ...s })));
      const can = [...new Set(deXuat.map((d) => d.id))].filter((i) => nhap.some((n) => n.id === i));
      if (!can.length) return { notes: nhap, decisions: [] };
      const d = await goi({ vai: 'hoa_giai', system: HOA_GIAI, user: `${goc}\n<notes>${JSON.stringify(nhap)}</notes>\n<suggestions>${JSON.stringify(deXuat)}</suggestions>`, kiem: (x) => (can.every((i) => x?.decisions?.some((y) => y.id === i && typeof y.final_text === 'string')) ? null : 'thiếu quyết định') });
      const theo = new Map(d.decisions.filter((x) => can.includes(x.id)).map((x) => [x.id, x]));
      return { notes: nhap.map((n) => ({ ...n, text: theo.get(n.id)?.final_text ?? n.text })), decisions: [...theo.values()] };
    });
    cong('cong_3_ban_cuoi', loiNoiDung(cuoi.notes, changes), ghi);
    return ket('waiting_approval', { hash: bam(cuoi.notes), missing: Object.keys(xem).filter((k) => xem[k].failed) });
  } catch (e) {
    if (e instanceof Dung) return ket('stopped', { step: e.buoc, reasons: e.ly });
    return ket('failed', { reasons: [e.code ?? 'UNKNOWN'] });
  }
}

const MUC = { breaking: 'Thay đổi cần chú ý', feature: 'Tính năng mới', performance: 'Nhanh hơn', fix: 'Sửa lỗi' };
export const markdown = (v, notes) => `# Phiên bản ${v}\n${Object.entries(MUC).map(([k, t]) => { const n = notes.filter((x) => x.section === k); return n.length ? `\n## ${t}\n\n${n.map((x) => `- ${x.text}`).join('\n')}\n` : ''; }).join('')}`;

/** Chỉ phát hành đúng bản người đã xem (so mã băm). Chạy lại thì không ghi lần hai. */
export function phatHanh(state, { hash, nguoi }, dir) {
  const notes = state.steps.hoa_giai?.notes;
  if (!notes || !nguoi || hash !== bam(notes)) throw new Error('Bản này chưa được duyệt, hoặc đã đổi sau khi duyệt.');
  const f = join(dir, `${state.version}.md`);
  const moi = markdown(state.version, notes);
  if (existsSync(f)) { if (readFileSync(f, 'utf8') === moi) return { created: false, file: f }; throw new Error(`${state.version} đã phát hành với nội dung khác.`); }
  writeFileSync(f, moi);
  return { created: true, file: f };
}
