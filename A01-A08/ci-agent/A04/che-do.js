// Tách chế độ lập kế hoạch (chỉ đọc) và chế độ thực hiện (được ghi, chỉ theo kế hoạch đã duyệt).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { TOOLS } from '../src/tools.js';

export const CAU_HINH = JSON.parse(readFileSync(new URL('cau-hinh.json', import.meta.url), 'utf8'));
export const maKeHoach = (plan) => createHash('sha256').update(JSON.stringify(plan)).digest('hex').slice(0, 16);

/** Tool ghi duy nhất. Ở bài này chỉ ghi vào một mảng, không gọi GitHub. */
export const taoCommentPr = (noiGhi) => ({
  name: 'comment_pr',
  run: ({ pr, body }) => { noiGhi.push({ pr, body }); return { commented: true, pr }; },
});

/** Trả về hàm gọi tool đã khoá theo chế độ. Model không tự đổi chế độ được. */
export function taoRuntime(mode = CAU_HINH.default_mode, { plan, approval, noiGhi = [] } = {}) {
  const c = CAU_HINH.modes[mode];
  if (!c) throw new Error(`Không có chế độ "${mode}".`);
  if (c.requires === 'approved_plan') {
    if (!plan || !approval) throw new Error('Chế độ execute cần kế hoạch đã được người duyệt.');
    if (approval.plan_hash !== maKeHoach(plan)) throw new Error('Kế hoạch đã đổi sau khi duyệt, phải duyệt lại.');
  }
  const kho = [...TOOLS, taoCommentPr(noiGhi)].filter((t) => c.tools.includes(t.name));
  const conLai = c.writes ? plan.actions.map((a) => JSON.stringify(a)) : [];
  return {
    mode, tools: kho.map((t) => t.name),
    goi(name, input) {
      const t = kho.find((x) => x.name === name);
      if (!t) return { is_error: true, error: { code: 'TOOL_NOT_IN_MODE', message: `Chế độ ${mode} không có tool "${name}".` } };
      if (name === 'comment_pr') {
        const i = conLai.indexOf(JSON.stringify({ tool: name, input }));
        if (i < 0) return { is_error: true, error: { code: 'NOT_IN_PLAN', message: 'Hành động này không có trong kế hoạch đã duyệt, hoặc đã làm rồi.' } };
        conLai.splice(i, 1);
      }
      return { is_error: false, data: t.run(input) };
    },
  };
}
