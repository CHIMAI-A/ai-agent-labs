// Thực hiện kế hoạch từng bước, ghi trạng thái ra file sau mỗi bước.
//   node A02/chay.js <thư mục làm việc> [--chet-sau s2:da-sua]
// --qua-file <thư mục>: bước hỏng thì trả file về như cũ, nhờ model viết lại các bước còn lại (tối đa 2 lần), rồi chạy tiếp.
//   Thêm --ke-hoach model thì bản kế hoạch đầu tiên cũng do model viết, từ --muc-tieu.
// --ke-hoach <file> chọn kế hoạch khác. Bước hỏng thì sửa kế hoạch rồi chạy lại, các bước đã xong được giữ nguyên.
// --chet-sau giả lập tắt đột ngột: ngay sau khi sửa file (da-sua) hoặc sau khi lưu xong bước (da-luu).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { claudeQuaFile } from '../src/llm.js';
import { lapKeHoach } from './lap-ke-hoach.js';

const { values: v, positionals: [dir] } = parseArgs({ allowPositionals: true, options: { 'chet-sau': { type: 'string', default: '' }, 'ke-hoach': { type: 'string', default: 'ke-hoach.json' }, 'qua-file': { type: 'string' }, 'muc-tieu': { type: 'string' } } });
const MAX_LAP_LAI = 2;
const llm = v['qua-file'] && claudeQuaFile(v['qua-file']);
const [buocChet, luc] = v['chet-sau'].split(':');
const fState = join(dir, 'trang-thai.json');
const doc = (f) => readFileSync(join(dir, f), 'utf8');
const ghiAnToan = (f, s) => { writeFileSync(`${f}.tmp`, s); renameSync(`${f}.tmp`, f); }; // không để lại file ghi dở

const state = existsSync(fState) ? JSON.parse(readFileSync(fState, 'utf8')) : { run_id: `refactor-${Date.now()}`, steps: {}, log: [] };
const luu = () => ghiAnToan(fState, `${JSON.stringify(state, null, 2)}\n`);
const noi = (s) => { console.log(s); state.log.push(s); };
const tatNgang = (id, khi) => { if (id === buocChet && luc === khi) { console.log(`!! tắt đột ngột ở ${id} (${khi})`); process.exit(137); } };

function daXong({ contains = [], not_contains = [], tests_pass }) {
  const loi = [];
  for (const [f, s] of contains) if (!doc(f).includes(s)) loi.push(`${f} chưa có "${s.trim()}"`);
  for (const [f, s] of not_contains) if (doc(f).includes(s)) loi.push(`${f} vẫn còn "${s}"`);
  if (!loi.length && tests_pass && spawnSync('node', ['--test'], { cwd: dir, env: { ...process.env, NODE_TEST_CONTEXT: '' } }).status !== 0) loi.push('test không đạt');
  return loi;
}

// Kế hoạch cũng nằm trong trạng thái, nên phiên mới chạy tiếp được cả khi kế hoạch đã được viết lại.
if (!state.plan) {
  state.plan = v['ke-hoach'] === 'model'
    ? await lapKeHoach(llm, dir, { goal: v['muc-tieu'], constraints: ['Test phải đạt sau từng bước', 'Không sửa file trong test/'] })
    : JSON.parse(readFileSync(new URL(v['ke-hoach'], import.meta.url), 'utf8'));
  state.goal = state.plan.goal; state.replans = [];
  luu();
}
const plan = state.plan;

/** Bước hỏng: giữ các bước đã xong, thay các bước còn lại. Hết lượt hoặc không có model thì dừng, chờ người. */
async function hong(i, loi) {
  const step = plan.steps[i];
  state.steps[step.id] = { status: 'failed', key: `${state.run_id}:${step.id}`, errors: loi };
  luu();
  noi(`${step.id} hỏng: ${loi.join('; ')}`);
  if (!llm || state.replans.length >= MAX_LAP_LAI) { noi(llm ? 'Đã lập lại kế hoạch 2 lần, cần người xem' : 'Cần lập lại kế hoạch'); luu(); process.exit(1); }
  const xong = plan.steps.slice(0, i);
  const moi = await lapKeHoach(llm, dir, plan, { xong, hong: step, loi, lan: state.replans.length + 1 });
  state.replans.push({ failed_step: step.id, errors: loi, old_steps: plan.steps.slice(i).map((s) => s.id), new_steps: moi.steps.map((s) => `${s.id}: ${s.title}`), why: moi.why });
  plan.steps = [...xong, ...moi.steps];
  noi(`Model lập lại kế hoạch: ${moi.why}`);
  for (const s of moi.steps) noi(`  bước mới ${s.id}: ${s.title}`);
  luu();
}

noi(Object.keys(state.steps).length ? `Chạy tiếp ${state.run_id}` : `Bắt đầu ${state.run_id}: ${plan.goal}`);
for (let i = 0; i < plan.steps.length; i++) {
  const step = plan.steps[i];
  const khoa = `${state.run_id}:${step.id}`; // idempotency key
  if (state.steps[step.id]?.status === 'done') { noi(`${step.id} đã xong từ lần trước, bỏ qua`); continue; }
  // Lần trước có thể đã sửa file xong nhưng chưa kịp lưu trạng thái: kiểm trước, không sửa hai lần.
  if (state.steps[step.id]?.status === 'running' && !daXong(step.done_when).length) {
    noi(`${step.id} file đã sửa từ trước khi tắt, không sửa lại`);
  } else {
    state.steps[step.id] = { status: 'running', key: khoa };
    luu();
    const goc = doc(step.edit.file);
    let s = goc, thieu;
    for (const [cu, moi] of step.edit.replace) {
      if (s.split(cu).length !== 2) { thieu = `Không tìm thấy đúng một chỗ "${cu.trim()}" trong ${step.edit.file}`; break; }
      s = s.replace(cu, () => moi);
    }
    if (thieu) { await hong(i, [thieu]); i--; continue; }
    ghiAnToan(join(dir, step.edit.file), s + (step.edit.append ?? ''));
    tatNgang(step.id, 'da-sua');
    const loi = daXong(step.done_when);
    if (loi.length) { ghiAnToan(join(dir, step.edit.file), goc); await hong(i, loi.map((l) => `chưa đạt done_when: ${l}`)); i--; continue; }
    noi(`${step.id} xong: ${step.title}`);
  }
  state.steps[step.id] = { status: 'done', key: khoa };
  luu();
  tatNgang(step.id, 'da-luu');
}
noi('Xong cả kế hoạch.');
luu();
