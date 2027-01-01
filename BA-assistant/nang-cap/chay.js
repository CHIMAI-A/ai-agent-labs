// node nang-cap/chay.js so 1|2       chạy bản cũ và bản mới trên mọi ca, lượt 1 hoặc 2
// node nang-cap/chay.js chay-lai 1|2  chỉ chạy lại ca bị lỗi của bản mới
// node nang-cap/chay.js cham         phiên khác chấm mù
// node nang-cap/chay.js tron-ven     một yêu cầu đi từ hỏi khách, viết story, vẽ quy trình tới rà lỗ hổng
// node nang-cap/chay.js ve           vẽ quy trình đặt hàng của bài M01
// node nang-cap/chay.js bang
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { thuThap } from '../A01/vong-lap.js';
import { cacSo, coTrong, docFile, ghiFile, goc, kiemKhuon, moiTruong, moVet, quaFile } from '../src/chung.js';
import { CA_HOI, CA_STORY, KHACH_CHATBOT } from './ca.js';
import { kiemSpec, ra, vietStory, xuat } from './chot.js';
import { BPMN, CHAM_HOI, CHAM_STORY, HOI, LO_HONG, MUC } from './prompt.js';

const [viec, luot] = process.argv.slice(2), T = 'nang-cap/ket-qua';
const doc = (f) => JSON.parse(docFile(`${T}/${f}.json`));
const mo = (ten, hop) => moiTruong(quaFile(typeof hop === 'function' ? hop : () => hop), moVet(`nang-cap/logs/${ten}.jsonl`, { ten: 'nang-cap', dauVao: ten }), { tong: 300_000, usd: 3 });
const loi = (e) => ({ loi: e.code ?? String(e) });
const cauChu = (c) => (typeof c === 'string' ? c : c.cau ?? c.noi_dung);
/** Đưa hai bản về cùng một cách trình bày, để người chấm không nhận ra bản nào qua khuôn. */
const trinhBay = (d) => `${d.user_stories.map((u) => `${u.id}. ${u.noi_dung}\n${d.acceptance_criteria.filter((a) => a.story === u.id).map((a) => `  - ${a.noi_dung}`).join('\n')}`).join('\n')}\nCâu hỏi cho khách:\n${d.cau_hoi.map((c) => `  - ${cauChu(c)}`).join('\n') || '  - Không có'}`;
/** Bản mới đứng ở A hay B do mã băm quyết định, không chọn tay. */
const dao = (k) => createHash('sha256').update(k).digest()[0] % 2 === 1;
async function veQuyTrinh(mt, yeuCau, ten) {
  const spec = await mt.goi({ vai: 've', system: BPMN, user: `<yeu_cau>\n${yeuCau}\n</yeu_cau>`, kiem: kiemSpec, maxOut: 6000 });
  const khongCanCu = spec.pools.flatMap((p) => p.nodes ?? []).filter((n) => !/^(start|end)Event$|Gateway$/.test(n.type) && !spec.can_cu.some((c) => c.id === n.id && coTrong(c.trich, yeuCau))).map((n) => n.name);
  ghiFile(`${T}/${ten}.spec.json`, spec);
  const f = goc(`${T}/${ten}`);
  for (const dang of ['bpmn', 'svg', 'drawio']) xuat(`${f}.spec.json`, `${f}.${dang}`, dang);
  const kiemTra = ra(`${f}.bpmn`, `${f}.review.html`).replace(/^.*\| /, '');
  const ten_buoc = new Set(spec.pools.flatMap((p) => (p.nodes ?? []).map((n) => n.name)));
  const { can_cu, ...quyTrinh } = spec;
  const { lo_hong } = await mt.goi({ vai: 'ra_lo_hong', system: LO_HONG, user: `<yeu_cau>\n${yeuCau}\n</yeu_cau>\n<quy_trinh>\n${JSON.stringify(quyTrinh)}\n</quy_trinh>`, maxOut: 3000, kiem: (d) => kiemKhuon(d, { lo_hong: 'array' }) ?? (d.lo_hong.length <= 5 && d.lo_hong.every((x) => ten_buoc.has(x.cho)) ? null : 'CHO_KHONG_CO_TRONG_QUY_TRINH') });
  const kq = { kiem_tra: kiemTra, buoc_khong_co_can_cu: khongCanCu, lo_hong };
  ghiFile(`${T}/${ten}.lo-hong.json`, kq); return kq;
}

if (viec === 'so') {
  await Promise.all(['cu', 'moi'].flatMap((pb) => {
    const mt = mo(`so-${pb}-${luot}`, `nc-${pb}-${luot}`);
    return [(async () => {
      const s = Object.fromEntries(await Promise.all(CA_STORY.map(async (c) => [c.ma, await vietStory(mt, pb, c.dau_vao).catch(loi)])));
      ghiFile(`${T}/story-${pb}-${luot}.json`, s);
    })(), (async () => {
      const muc = Object.keys(pb === 'cu' ? Object.fromEntries(Object.entries(MUC).filter(([k]) => k !== 'muc_tieu')) : MUC);
      const h = Object.fromEntries(await Promise.all(CA_HOI.map(async (c) => [c.ma, await mt.goi({ vai: 'hoi', system: HOI[pb], user: `<hoi_thoai>\nKhách: ${c.dau_vao}\n</hoi_thoai>\n<con_thieu>${muc.join(', ')}</con_thieu>`, kiem: (d) => kiemKhuon(d, { thong_tin: 'array', hanh_dong: ['hoi', 'viet'], cau_hoi: 'array' }), maxOut: 2000 }).catch(loi)])));
      ghiFile(`${T}/hoi-${pb}-${luot}.json`, h);
    })()];
  }));
} else if (viec === 'chay-lai') {
  const f = `story-moi-${luot}`, s = doc(f), mt = mo(`so-moi-${luot}-chay-lai`, `nc-sua-${luot}`);
  for (const c of CA_STORY) if (s[c.ma].loi) s[c.ma] = await vietStory(mt, 'moi', c.dau_vao).catch(loi);
  ghiFile(`${T}/${f}.json`, s);
} else if (viec === 'cham') {
  // Chỉ chấm bài chưa có điểm, nên chạy lại không tốn thêm.
  const kq = existsSync(goc(`${T}/cham.json`)) ? doc('cham') : { story: {}, hoi: {} }, mt = mo(`cham-${Object.keys(kq.story).length ? 2 : 1}`, (v) => `nc-${v}`);
  const ca = [1, 2].flatMap((l) => [...CA_STORY.map((c) => ['story', c, l]), ...CA_HOI.map((c) => ['hoi', c, l])]);
  await Promise.all(ca.map(async ([loai, c, l]) => {
    const k = `${c.ma}-${l}`; if (kq[loai][k] && !kq[loai][k].loi) return;
    const cu = doc(`${loai}-cu-${l}`)[c.ma], moi = doc(`${loai}-moi-${l}`)[c.ma];
    if (cu.loi || moi.loi) { kq[loai][k] = { loi: [cu.loi, moi.loi] }; return; }
    const d = dao(k), bay = loai === 'story' ? trinhBay : (x) => x.cau_hoi.map((q, i) => `${i + 1}. ${q.cau}`).join('\n');
    const [A, B] = (d ? [moi, cu] : [cu, moi]).map(bay);
    const r = await mt.goi({ vai: `cham-${loai}-${l}`, system: loai === 'story' ? CHAM_STORY : CHAM_HOI, user: `<yeu_cau>\n${c.dau_vao}\n</yeu_cau>\n<ban_A>\n${A}\n</ban_A>\n<ban_B>\n${B}\n</ban_B>`, maxOut: 3000, kiem: (x) => kiemKhuon(x, { A: 'any', B: 'any', hon: ['A', 'B', 'ngang'], ly_do: 'string' }) }).catch(loi);
    kq[loai][k] = r.loi ? r : { cu: d ? r.B : r.A, moi: d ? r.A : r.B, hon: r.hon === 'ngang' ? 'ngang' : (r.hon === 'A') === d ? 'moi' : 'cu', ly_do: r.ly_do };
  }));
  ghiFile(`${T}/cham.json`, kq);
} else if (viec === 'tron-ven') {
  const mt = mo('tron-ven', 'nc-tron-ven'), yc = CA_HOI[0].dau_vao, noi = [yc];
  const khach = async (ch) => { const t = [...new Set(ch.slice(0, 2).map((c) => KHACH_CHATBOT[c.muc]))].join(' '); noi.push(t); return t; };
  const thu = await thuThap(yc, { mt, hoiKhach: khach, muc: MUC, prompt: HOI.moi, duBai: () => true });
  ghiFile(`${T}/tron-ven.json`, { thu_thap: thu, ...(thu.ly_do_dung === 'du_thong_tin' ? { viet: await vietStory(mt, 'moi', noi.join('\n')) } : {}) });
  console.log(thu.ly_do_dung, thu.so_vong);
} else if (viec === 've') {
  console.log(JSON.stringify(await veQuyTrinh(mo('ve', 'nc-ve'), docFile('M01/yeu-cau.md'), 'dat-hang'), null, 1));
} else if (viec === 'bang') {
  const cham = doc('cham'), dem = (loai, pb, f) => Object.values(cham[loai]).filter((x) => !x.loi).reduce((s, x) => s + f(x[pb]), 0);
  const so = (pb) => [1, 2].flatMap((l) => CA_STORY.map((c) => [c, doc(`story-${pb}-${l}`)[c.ma]])).filter(([, d]) => !d.loi);
  const tb = (pb, f) => { const s = so(pb); return (s.reduce((t, x) => t + f(x), 0) / s.length).toFixed(1); };
  const soLa = ([c, d]) => [...new Set(cacSo(d.acceptance_criteria.map((a) => a.noi_dung).join('\n')))].filter((n) => !['0', '1'].includes(n) && !cacSo(c.dau_vao).some((b) => Math.abs(b - n) <= 1)).length;
  const hon = (loai) => ['moi', 'cu', 'ngang'].map((k) => Object.values(cham[loai]).filter((x) => x.hon === k).length);
  const cot = { bia: 'Điều khách không nói mà tự thêm', bo_sot: 'Điều khách có nói mà bỏ sót', cho_trong_chua_hoi: 'Chỗ trống quan trọng mà không hỏi lại', khong_kiem_duoc: 'Tiêu chí không kiểm được' };
  const dong = (ten, f) => `| ${ten} | ${f('cu')} | ${f('moi')} |`;
  const hoiCau = (pb, lo, loc) => Object.entries(cham.hoi).filter(([k, x]) => !x.loi && loc(k)).reduce((s, [, x]) => s + x[pb].filter((v) => v === lo).length, 0);
  const H6 = (k) => k.startsWith('H6'), khac = (k) => !H6(k);
  ghiFile('nang-cap/bang.md', `## Viết story, ${so('cu').length} và ${so('moi').length} bài\n\n| | Cũ | Mới |\n|---|---|---|\n${[
    dong('Story mỗi bài', (p) => tb(p, ([, d]) => d.user_stories.length)), dong('Tiêu chí mỗi bài', (p) => tb(p, ([, d]) => d.acceptance_criteria.length)), dong('Câu hỏi cho khách mỗi bài', (p) => tb(p, ([, d]) => d.cau_hoi.length)),
    dong('Số lạ trong tiêu chí (code đếm)', (p) => so(p).reduce((s, x) => s + soLa(x), 0)), ...Object.entries(cot).map(([k, ten]) => dong(`Người chấm: ${ten}`, (p) => dem('story', p, (x) => x[k].length)))].join('\n')}\n\nNgười chấm chọn: mới ${hon('story')[0]}, cũ ${hon('story')[1]}, ngang ${hon('story')[2]}.\nTiêu chí không có căn cứ bị code chuyển thành câu hỏi, chỉ bản mới có chốt này: ${so('moi').reduce((s, [, d]) => s + d.bi_chuyen, 0)}.\n\n## Hỏi khách ở lượt đầu\n\n| | Cũ | Mới |\n|---|---|---|\n${[
    dong('5 ca nêu sẵn giải pháp: câu hỏi về vấn đề', (p) => hoiCau(p, 'van_de', khac)), dong('5 ca nêu sẵn giải pháp: câu hỏi về chi tiết giải pháp', (p) => hoiCau(p, 'giai_phap', khac)), dong('Ca đã rõ vấn đề: câu hỏi thừa', (p) => hoiCau(p, 'thua', H6)), dong('Ca đã rõ vấn đề: câu hỏi lại về vấn đề', (p) => hoiCau(p, 'van_de', H6))].join('\n')}\n\nNgười chấm chọn: mới ${hon('hoi')[0]}, cũ ${hon('hoi')[1]}, ngang ${hon('hoi')[2]}.\n\n## Lý do của người chấm\n\n${Object.entries({ ...cham.story, ...cham.hoi }).map(([k, x]) => `- **${k}**: ${x.hon ?? 'lỗi'}. ${(x.ly_do ?? JSON.stringify(x.loi)).replace(/\n/g, ' ')}`).join('\n')}\n`);
  console.log(docFile('nang-cap/bang.md'));
}
