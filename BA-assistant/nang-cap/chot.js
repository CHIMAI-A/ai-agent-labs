// Các chốt do code giữ cho phần nâng cấp.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coTrong, goc, kiemKhuon } from '../src/chung.js';
import { STORY } from './prompt.js';

export const LOAI = ['thuong', 'bien', 'loi'];
/** Mỗi story phải xét đủ ba loại: có tiêu chí, hoặc có câu hỏi cho khách, hoặc nói rõ vì sao không áp dụng. Trả về các chỗ còn thiếu. */
export const chuaXet = (d) => d.user_stories.flatMap((u) => LOAI.filter((l) => ![...d.acceptance_criteria, ...d.cau_hoi, ...d.khong_ap_dung].some((x) => x.story === u.id && x.loai === l)).map((l) => `${u.id}: ${l}`));
export const kiemStory = (d) => kiemKhuon(d, { user_stories: 'array', acceptance_criteria: 'array', cau_hoi: 'array', khong_ap_dung: 'array' }) ?? (d.user_stories.length ? null : 'KHONG_CO_STORY');
/** Tiêu chí không có câu trích đúng trong yêu cầu thì chuyển thành câu hỏi cho khách, không giữ làm tiêu chí. */
export function locStory(d, yeuCau) {
  const sai = d.acceptance_criteria.filter((a) => !a.trich || !coTrong(a.trich, yeuCau));
  return { ...d, acceptance_criteria: d.acceptance_criteria.filter((a) => !sai.includes(a)), cau_hoi: [...d.cau_hoi, ...sai.map((a) => ({ story: a.story, loai: a.loai, cau: `Cần xác nhận: ${a.noi_dung}` }))], bi_chuyen: sai.length };
}

const rong = { cu: (d) => kiemKhuon(d, { user_stories: 'array', acceptance_criteria: 'array', cau_hoi: 'array' }), moi: kiemStory };
/** Thiếu loại nào thì nói rõ cho model bổ sung đúng một lần. Vẫn thiếu thì giữ bài và ghi chua_xet cho BA, không bỏ cả bài. */
export async function vietStory(mt, pb, yeuCau) {
  const q = { vai: 'viet_story', system: STORY[pb], user: `<yeu_cau>\n${yeuCau}\n</yeu_cau>`, kiem: rong[pb], maxOut: 6000 };
  let d = await mt.goi(q);
  if (pb === 'cu') return d;
  const thieu = chuaXet(d);
  if (thieu.length) { mt.ghi({ event: 'yeu_cau_bo_sung', thieu }); d = await mt.goi({ ...q, user: `${q.user}\n<ban_truoc>\n${JSON.stringify(d)}\n</ban_truoc>\n<chuong_trinh>Các story chưa xét đủ ba loại: ${thieu.join('; ')}. Trả lại toàn bộ JSON đã bổ sung, giữ nguyên phần đúng.</chuong_trinh>` }); }
  return { ...locStory(d, yeuCau), chua_xet: chuaXet(d) };
}

// Thư mục bpmn-process-modeler tải từ GitHub của BA Zone. Không đặt BPMN_SKILL thì lấy bản đã cài trong Claude Code.
const LENH = process.env.BPMN_SKILL ?? [goc('../.claude/skills/bpmn-assistant')].find(existsSync);
const py = (file, ...a) => { if (!LENH) throw new Error('Cần đặt BPMN_SKILL'); return execFileSync('python3', ['-I', join(LENH, 'scripts', file), ...a], { encoding: 'utf8', stdio: 'pipe' }); };
export const xuat = (specFile, ra, dang) => py('build_bpmn.py', specFile, ra, '--format', dang).trim();
export const ra = (bpmn, html) => py('review_bpmn.py', bpmn, html).trim();

/** Kiểm đường đi: mọi node tới được từ điểm bắt đầu và tới được một điểm kết thúc, nhánh rẽ có tên. */
export function kiemDuong(spec) {
  const s = kiemKhuon(spec, { process_name: 'string', pools: 'array', flows: 'array', can_cu: 'array' });
  if (s) return s;
  const nodes = spec.pools.flatMap((p) => p.nodes ?? []), t = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const di = (dau, chieu) => { const thay = new Set(dau), q = [...dau]; while (q.length) { const x = q.pop(); for (const y of chieu(x)) if (!thay.has(y)) { thay.add(y); q.push(y); } } return thay; };
  const bien = (x) => nodes.filter((n) => n.attachedTo === x).map((n) => n.id);
  const toi = di(nodes.filter((n) => n.type === 'startEvent').map((n) => n.id), (x) => [...spec.flows.filter((f) => f.source === x).map((f) => f.target), ...bien(x)]);
  const ve = di(nodes.filter((n) => n.type === 'endEvent').map((n) => n.id), (x) => spec.flows.filter((f) => f.target === x).map((f) => f.source));
  const ket = nodes.find((n) => !toi.has(n.id) || !ve.has(n.id));
  if (ket) return `DUT_DUONG_${ket.id}`;
  for (const n of nodes.filter((x) => x.type === 'exclusiveGateway')) { const r = spec.flows.filter((f) => f.source === n.id); if (r.length > 1 && r.some((f) => !f.name)) return `NHANH_KHONG_TEN_${n.id}`; }
  return Object.keys(t).length === nodes.length ? null : 'TRUNG_ID';
}
export function kiemSpec(spec) {
  const s = kiemDuong(spec); if (s) return s;
  const d = mkdtempSync(join(tmpdir(), 'bpmn-')); writeFileSync(join(d, 's.json'), JSON.stringify(spec));
  try { xuat(join(d, 's.json'), join(d, 's.svg'), 'svg'); return null; } catch (e) { return `SPEC_LOI ${String(e.stderr ?? e.message).slice(0, 300)}`; }
}
