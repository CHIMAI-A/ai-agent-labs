// Gom kết quả thành một tài liệu cho BA, kèm sơ đồ.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ra, xuat } from '../nang-cap/chot.js';
import { TANG } from './prompt.js';

const gach = (ds, f = (x) => x) => (ds.length ? ds.map((x) => `- ${f(x)}`).join('\n') : '- Không có');
const LOAI = { thuong: 'thường', bien: 'biên', loi: 'lỗi' };
export function xuatTaiLieu(kq, dir) {
  mkdirSync(dir, { recursive: true });
  const f = (ten) => join(dir, ten), qt = kq.quy_trinh;
  let soDo = 'Chưa vẽ được quy trình.';
  if (qt) {
    writeFileSync(f('quy-trinh.spec.json'), JSON.stringify(qt.spec, null, 1));
    for (const d of ['bpmn', 'svg', 'drawio']) xuat(f('quy-trinh.spec.json'), f(`quy-trinh.${d}`), d);
    const kiem = ra(f('quy-trinh.bpmn'), f('quy-trinh.review.html')).replace(/^.*\| /, '');
    soDo = `![Quy trình](quy-trinh.svg)\n\nMở bằng [bpmn.io](https://demo.bpmn.io): [quy-trinh.bpmn](quy-trinh.bpmn). Mở bằng draw.io: [quy-trinh.drawio](quy-trinh.drawio).\n\nScript của skill báo: \`${kiem}\`.${/skipped/.test(kiem) ? ' Chưa kiểm theo XSD của OMG.' : ''}${/layout=[1-9]/.test(kiem) ? ' Có chỗ nhãn hoặc đường nối đè lên nhau, cần chỉnh tay.' : ''}${qt.cu ? ' **Sơ đồ là bản nháp**, chưa cập nhật câu trả lời sau cùng.' : ''}${qt.khong_can_cu.length ? `\n\nBước chưa có câu trích của khách, BA cần xem: ${qt.khong_can_cu.join('; ')}.` : ''}`;
  }
  const tang = Object.entries(TANG).map(([k, ten]) => `**${ten}**\n${gach(kq.da_biet.filter((b) => b.tang === k), (b) => `${b.noi_dung} (khách nói: "${b.trich}")`)}`).join('\n\n');
  const st = kq.user_stories.map((u) => `### ${u.id}. ${u.tieu_de}\n\n**Là** ${u.la}, **tôi muốn** ${u.muon}, **để** ${u.de}.\n\nINVEST: ${Object.entries(u.invest).map(([k, v]) => `${k} ${v ? '✅' : '⚠'}`).join(' ')}${u.invest_ghi_chu ? `. ${u.invest_ghi_chu}` : ''}\n\n${kq.acceptance_criteria.filter((a) => a.story === u.id).map((a) => `**${a.id} (${LOAI[a.loai]}): ${a.ten}**\n- **Given** ${a.given}\n- **When** ${a.when}\n- **Then** ${a.then}`).join('\n\n')}`).join('\n\n');
  const md = `# ${qt?.spec.process_name ?? 'Tài liệu yêu cầu'}

Yêu cầu ban đầu: "${kq.yeu_cau.trim()}"

Bản nháp do AI soạn, BA cần đọc lại. Tổng số lượt hỏi khách: ${kq.so_luot_hoi}.

## 1. Hiểu nhu cầu

${kq.hieu_la}

## 2. Điều khách đã nói

${tang}

## 3. User story và acceptance criteria

${st}

## 4. Quy trình

${soDo}

## 5. Lỗ hổng còn lại của quy trình

${gach(qt?.lo_hong ?? [], (l) => `**${l.cho}** (${l.muc === 'nghiem_trong' ? 'nghiêm trọng' : 'nên xem'}): ${l.tinh_huong} ${l.hau_qua} Cần hỏi: ${l.cau_hoi}`)}

## 6. Câu hỏi còn mở

${gach(kq.cau_hoi, (c) => `${c.quan_trong ? '**Quan trọng.** ' : ''}${c.cau}`)}

## 7. Giả định, chưa ai xác nhận

${gach(kq.gia_dinh)}
${kq.con_loi.length ? `\n## Chương trình lưu ý BA\n\n${gach(kq.con_loi)}\n` : ''}
---
Làm theo skill miễn phí của Phúc NT · BA Zone: Ask Why, User Story & AC Writer, BPMN Assistant. https://github.com/phucnt-bazone-vietnam
`;
  writeFileSync(f('tai-lieu.md'), md);
  return md;
}
