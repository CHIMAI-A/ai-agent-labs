// Thực hiện kế hoạch từng bước, ghi trạng thái ra file sau mỗi bước.
//   node A02/chay.js <thư mục làm việc> [--chet-sau s2:da-sua]
// --ke-hoach <file> chọn kế hoạch khác. Bước hỏng thì sửa kế hoạch rồi chạy lại, các bước đã xong được giữ nguyên.
// --chet-sau giả lập tắt đột ngột: ngay sau khi sửa file (da-sua) hoặc sau khi lưu xong bước (da-luu).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values: v, positionals: [dir] } = parseArgs({ allowPositionals: true, options: { 'chet-sau': { type: 'string', default: '' }, 'ke-hoach': { type: 'string', default: 'ke-hoach.json' } } });
const [buocChet, luc] = v['chet-sau'].split(':');
const plan = JSON.parse(readFileSync(new URL(v['ke-hoach'], import.meta.url), 'utf8'));
const fState = join(dir, 'trang-thai.json');
const doc = (f) => readFileSync(join(dir, f), 'utf8');
const ghiAnToan = (f, s) => { writeFileSync(`${f}.tmp`, s); renameSync(`${f}.tmp`, f); }; // không để lại file ghi dở

const state = existsSync(fState) ? JSON.parse(readFileSync(fState, 'utf8')) : { run_id: `refactor-${Date.now()}`, goal: plan.goal, steps: {}, log: [] };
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

noi(Object.keys(state.steps).length ? `Chạy tiếp ${state.run_id}` : `Bắt đầu ${state.run_id}: ${plan.goal}`);
for (const step of plan.steps) {
  const khoa = `${state.run_id}:${step.id}`; // idempotency key
  if (state.steps[step.id]?.status === 'done') { noi(`${step.id} đã xong từ lần trước, bỏ qua`); continue; }
  // Lần trước có thể đã sửa file xong nhưng chưa kịp lưu trạng thái: kiểm trước, không sửa hai lần.
  if (state.steps[step.id]?.status === 'running' && !daXong(step.done_when).length) {
    noi(`${step.id} file đã sửa từ trước khi tắt, không sửa lại`);
  } else {
    state.steps[step.id] = { status: 'running', key: khoa };
    luu();
    let s = doc(step.edit.file);
    for (const [cu, moi] of step.edit.replace) {
      if (s.split(cu).length !== 2) { state.steps[step.id] = { status: 'failed', key: khoa, errors: [`Không tìm thấy đúng một chỗ "${cu.trim()}" trong ${step.edit.file}`] }; luu(); noi(`${step.id} lỗi: cần lập lại kế hoạch`); process.exit(1); }
      s = s.replace(cu, () => moi);
    }
    ghiAnToan(join(dir, step.edit.file), s + (step.edit.append ?? ''));
    tatNgang(step.id, 'da-sua');
    const loi = daXong(step.done_when);
    if (loi.length) { state.steps[step.id] = { status: 'failed', key: khoa, errors: loi }; luu(); noi(`${step.id} chưa đạt done_when: ${loi.join('; ')}. Cần lập lại kế hoạch`); process.exit(1); }
    noi(`${step.id} xong: ${step.title}`);
  }
  state.steps[step.id] = { status: 'done', key: khoa };
  luu();
  tatNgang(step.id, 'da-luu');
}
noi('Xong cả kế hoạch.');
luu();
