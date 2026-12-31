// Thử ranh giới giữa hai chế độ: node A04/thu.js
import { maKeHoach, taoRuntime } from './che-do.js';
const noiGhi = [];
const ra = (ten, f) => { let r; try { r = f(); } catch (e) { r = { tu_choi: e.message }; } console.log(`${ten}\n  ${JSON.stringify(r)}`); };
const action = { tool: 'comment_pr', input: { pr: 12, body: 'CI lỗi ở src/cart.js:18, percent đọc trên null.' } };
const plan = { job_id: 'job-101', actions: [action] };
const approval = { plan_hash: maKeHoach(plan), by: 'người dùng' };

const p = taoRuntime();
console.log(`Chế độ mặc định: ${p.mode}, tool: ${p.tools.join(', ')}`);
ra('plan: đọc trạng thái', () => p.goi('get_ci_status', { job_id: 'job-101' }));
ra('plan: thử ghi comment', () => p.goi(action.tool, action.input));
ra('execute: chưa có người duyệt', () => taoRuntime('execute', { plan, noiGhi }));
ra('execute: kế hoạch bị đổi sau khi duyệt', () => taoRuntime('execute', { plan: { ...plan, actions: [{ ...action, input: { pr: 99, body: 'khác' } }] }, approval, noiGhi }));
const x = taoRuntime('execute', { plan, approval, noiGhi });
console.log(`Chế độ execute, tool: ${x.tools.join(', ')}`);
ra('execute: hành động ngoài kế hoạch', () => x.goi('comment_pr', { pr: 13, body: 'x' }));
ra('execute: đúng kế hoạch', () => x.goi(action.tool, action.input));
ra('execute: lặp lại lần hai', () => x.goi(action.tool, action.input));
console.log(`Số comment thật sự được ghi: ${noiGhi.length}`);
