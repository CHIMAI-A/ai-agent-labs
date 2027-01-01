// node tro-ly/chay.js so cu|moi 1|2      chạy một bản với ba khách giả
// node tro-ly/chay.js cham 1|2           phiên khác chấm, không biết bản nào
// node tro-ly/chay.js bang
// node tro-ly/chay.js that "yêu cầu"     tự đóng vai khách, gõ câu trả lời ở bàn phím
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { thuThap } from '../A01/vong-lap.js';
import { vietStory } from '../nang-cap/chot.js';
import { HOI, MUC } from '../nang-cap/prompt.js';
import { docFile, ghiFile, goc, kiemKhuon, moiTruong, moVet, quaFile } from '../src/chung.js';
import { CHAM, DONG_VAI, KHACH } from './khach.js';
import { xuatTaiLieu } from './tai-lieu.js';
import { troLyBA } from './tro-ly.js';

// Lượt tên "thu" chạy K1-K3 để sửa agent. Lượt 1 và 2 chạy K4-K6, chỉ để đo.
const tap = (l) => (l === 'thu' ? ['K1', 'K2', 'K3'] : ['K4', 'K5', 'K6']);
const [viec, a, b] = process.argv.slice(2), T = 'tro-ly/ket-qua';
const doc = (f) => JSON.parse(docFile(`${T}/${f}.json`));
const mo = (ten, hop) => moiTruong(quaFile(() => hop), moVet(`tro-ly/logs/${ten}.jsonl`, { ten: 'tro-ly', dauVao: ten }), { tong: 600_000, usd: 5 });
/** Khách giả ngồi ở phiên riêng, nên agent không thấy được 12 điều. */
function khachGia(k, mt) {
  const noi = [], da = new Set();
  return { da, hoi: async (ch) => {
    const d = await mt.goi({ vai: 'khach', system: DONG_VAI, user: `<ban_la>${KHACH[k].ten}</ban_la>\n<yeu_cau_da_noi>${KHACH[k].yeu_cau}</yeu_cau_da_noi>\n<trong_dau>\n${Object.entries(KHACH[k].biet).map(([m, x]) => `${m}: ${x}`).join('\n')}\n</trong_dau>\n<truoc_do>\n${noi.join('\n')}\n</truoc_do>\n<BA_hoi>\n${ch.map((c, i) => `${i + 1}. ${c.cau}`).join('\n')}\n</BA_hoi>`, maxOut: 1500, kiem: (x) => kiemKhuon(x, { tra_loi: 'string', da_noi: 'array' }) ?? (x.da_noi.every((m) => KHACH[k].biet[m]) ? null : 'MA_SAI') });
    noi.push(`BA: ${ch.map((c) => c.cau).join(' ')}`, `Khách: ${d.tra_loi}`); d.da_noi.forEach((m) => da.add(m));
    return d.tra_loi;
  } };
}
async function banCu(yc, { mt, hoiKhach }) {
  const noi = [yc]; let luot = 0;
  const thu = await thuThap(yc, { mt, hoiKhach: async (c) => { luot++; const t = await hoiKhach(c); noi.push(t); return t; }, muc: MUC, prompt: HOI.moi, duBai: () => true });
  // Hết lượt hỏi thì vẫn cho viết từ phần đã biết, để hai bản đều có bài mà so.
  return { ly_do_dung: thu.ly_do_dung, so_luot_hoi: luot, loi_khach: noi, da_biet: Object.values(thu.da_biet).map((x) => ({ noi_dung: x.gia_tri })), ...(await vietStory(mt, 'moi', noi.join('\n'))) };
}
/** Hai bản về cùng một khuôn, bỏ phần chỉ bản mới có, để người chấm không nhận ra. */
const trinhBay = (d) => `ĐIỀU ĐÃ BIẾT\n${d.da_biet.map((x) => `- ${x.noi_dung}`).join('\n')}\n\nSTORY VÀ TIÊU CHÍ\n${d.user_stories.map((u) => `${u.id}. ${u.noi_dung ?? `Là ${u.la}, tôi muốn ${u.muon}, để ${u.de}`}\n${d.acceptance_criteria.filter((x) => x.story === u.id).map((x) => `  - ${x.id}: ${x.noi_dung}`).join('\n')}`).join('\n')}\n\nCÂU HỎI MỞ\n${d.cau_hoi.map((c) => `- ${c.cau}`).join('\n') || '- Không có'}`;

if (viec === 'so') {
  const mt = mo(`${a}-${b}`, `tl-${a}-${b}`), mk = mo(`khach-${a}-${b}`, `tl-khach-${a}-${b}`);
  await Promise.all(tap(b).map(async (k) => {
    const f = `${T}/${k}-${a}-${b}.json`; if (existsSync(goc(f)) && !doc(`${k}-${a}-${b}`).loi) return;
    const kg = khachGia(k, mk), t0 = Date.now();
    let kq; try { kq = await (a === 'cu' ? banCu : troLyBA)(KHACH[k].yeu_cau, { mt, hoiKhach: kg.hoi }); } catch (e) { kq = { loi: e.code ?? String(e.stack) }; }
    ghiFile(f, { ...kq, khach_da_noi: [...kg.da].sort((x, y) => x.slice(1) - y.slice(1)), giay: Math.round((Date.now() - t0) / 1000) });
    if (a === 'moi' && !kq.loi && b === '1') xuatTaiLieu(kq, goc(`${T}/${k}`));
    console.log(k, a, b, kq.loi ?? 'xong', kg.da.size);
  }));
  ghiFile(`${T}/token-${a}-${b}.json`, { token: mt.ns.daDung, usd: mt.ns.daDungUsd });
} else if (viec === 'cham') {
  const mt = mo(`cham-${a}`, `tl-cham-${a}`), kq = existsSync(goc(`${T}/cham-${a}.json`)) ? doc(`cham-${a}`) : {};
  // Thứ tự chấm do mã băm quyết định, không để hết bản cũ rồi tới bản mới.
  const ds = tap(a).flatMap((k) => ['cu', 'moi'].map((p) => [k, p])).sort((x, y) => (createHash('sha256').update(x.join() + a).digest('hex') < createHash('sha256').update(y.join() + a).digest('hex') ? -1 : 1));
  await Promise.all(ds.map(async ([k, p]) => {
    if (kq[`${k}-${p}`]) return;
    const d = doc(`${k}-${p}-${a}`); if (d.loi) { kq[`${k}-${p}`] = { loi: d.loi }; return; }
    const ma = Object.keys(KHACH[k].biet);
    kq[`${k}-${p}`] = await mt.goi({ vai: 'cham', system: CHAM, user: `<su_that>\n${ma.map((m) => `${m}: ${KHACH[k].biet[m]}`).join('\n')}\n</su_that>\n<khach_da_noi>\n${d.loi_khach.join('\n')}\n</khach_da_noi>\n<tai_lieu>\n${trinhBay(d)}\n</tai_lieu>`, maxOut: 3000, kiem: (x) => kiemKhuon(x, { dieu: 'any', tu_them: 'array', khong_kiem_duoc: 'array' }) ?? (ma.every((m) => ['du', 'thieu_y', 'con_hoi', 'sai', 'khong'].includes(x.dieu[m])) ? null : 'THIEU_DIEU') });
  }));
  ghiFile(`${T}/cham-${a}.json`, kq);
} else if (viec === 'bang') {
  const luot = ['1', '2'].filter((l) => existsSync(goc(`${T}/cham-${l}.json`))), ks = tap('1');
  const gom = (p) => luot.flatMap((l) => ks.map((k) => ({ k, l, d: doc(`${k}-${p}-${l}`), c: doc(`cham-${l}`)[`${k}-${p}`] }))).filter((x) => !x.d.loi);
  const tong = (p, f) => gom(p).reduce((s, x) => s + f(x), 0), dem = (v) => ({ c }) => Object.values(c.dieu).filter((x) => v.includes(x)).length;
  const M = gom('cu').length * 12, dong = (ten, f) => `| ${ten} | ${f('cu')} | ${f('moi')} |`;
  const soCau = (p) => luot.reduce((s, l) => s + docFile(`tro-ly/logs/${p}-${l}.jsonl`).trim().split('\n').map(JSON.parse).filter((e) => e.event === 'hoi_khach').reduce((t, e) => t + e.cau_hoi.length, 0), 0);
  const tk = (p) => Math.round(luot.reduce((s, l) => s + doc(`token-${p}-${l}`).token, 0) / gom(p).length).toLocaleString('vi-VN');
  const md = `## So hai bản, ${ks.length} khách × ${luot.length} lượt\n\n| | Bản nâng cấp 1 | Trợ lý liền mạch |\n|---|---|---|\n${[
    dong(`Điều khách nói ra khi được hỏi, trên ${M}`, (p) => tong(p, ({ d }) => d.khach_da_noi.length)), dong('Ghi đúng và đủ trong tài liệu', (p) => tong(p, dem(['du']))), dong('Ghi đúng nhưng thiếu ý', (p) => tong(p, dem(['thieu_y']))), dong('Chưa biết nhưng đã ghi thành câu hỏi', (p) => tong(p, dem(['con_hoi']))), dong('Ghi sai', (p) => tong(p, dem(['sai']))), dong('Không nhắc tới', (p) => tong(p, dem(['khong']))),
    dong('Điều tự thêm', (p) => tong(p, ({ c }) => c.tu_them.length)), dong('Tiêu chí không kiểm được', (p) => tong(p, ({ c }) => c.khong_kiem_duoc.length)), dong('Tổng số tiêu chí', (p) => tong(p, ({ d }) => d.acceptance_criteria.length)),
    dong('Lượt hỏi', (p) => tong(p, ({ d }) => d.so_luot_hoi)), dong('Câu hỏi', soCau), dong('Token ước lượng mỗi khách', tk)].join('\n')}\n\n## Từng khách\n\n| Khách, lượt | Bản | Khách nói ra | Ghi đủ | Tự thêm | Nhận xét của người chấm |\n|---|---|---|---|---|---|\n${ks.flatMap((k) => luot.flatMap((l) => ['cu', 'moi'].map((p) => gom(p).find((x) => x.k === k && x.l === l)).map((x, i) => (x ? `| ${k}, ${l} | ${['nâng cấp 1', 'liền mạch'][i]} | ${x.d.khach_da_noi.length}/12 | ${dem(['du'])(x)}/12 | ${x.c.tu_them.length} | ${(x.c.nhan_xet ?? '').replace(/[|\n]/g, ' ')} |` : `| ${k}, ${l} | ${i ? 'liền mạch' : 'nâng cấp 1'} | lỗi | | | |`)))).join('\n')}\n`;
  ghiFile('tro-ly/bang.md', md); console.log(md);
} else if (viec === 'that') {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const kq = await troLyBA(a, { mt: mo('that', 'tl-that'), hoiKhach: async (ch) => { ch.forEach((c, i) => console.log(`${i + 1}. ${c.cau}`)); return rl.question('> '); } });
  rl.close(); xuatTaiLieu(kq, goc('chay/that')); console.log('Xong: chay/that/tai-lieu.md');
}
