// A05. Bộ nhớ theo từng dự án. Mỗi ghi nhớ có trạng thái, câu nguồn và lịch sử thay đổi. Nằm trong file, không chỉ trong hội thoại.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { coTrong, kiemKhuon, tim } from '../src/chung.js';

export const PROMPT = `Bạn là trợ lý BA, trả lời về đúng một dự án. Bạn nhận: ghi nhớ của dự án, đoạn tài liệu liên quan, và tin nhắn mới.

Khi trả lời:
- Ghi nhớ "da_xac_nhan" được ưu tiên hơn tài liệu, vì đó là quyết định mới hơn của khách.
- Ghi nhớ "chua_xac_nhan" chỉ được nhắc kèm chữ "chưa xác nhận", không dùng như quy định.
- Giá trị trong "gia_tri_cu" đã hết hiệu lực, không dùng.
- Không có thông tin thì nói là không có. Không lấy từ dự án khác.

Khi tin nhắn có thông tin nghiệp vụ mới, ghi vào ghi_nho. Chốt rõ ràng thì "da_xac_nhan". Còn "chắc là", "để hỏi lại" thì "chua_xac_nhan". Nếu cùng chuyện với một ghi nhớ đã có thì dùng lại đúng khoá đó. "trich" chép nguyên văn từ tin nhắn.

Chỉ trả JSON: {"tra_loi":"...","nguon":["id tài liệu hoặc khoá ghi nhớ"],"ghi_nho":[{"khoa":"phi_giao_noi_thanh","gia_tri":"...","trang_thai":"da_xac_nhan"|"chua_xac_nhan","trich":"..."}]}`;
const kiem = (d) => kiemKhuon(d, { tra_loi: 'string', nguon: 'array', ghi_nho: 'array' }) ?? (d.ghi_nho.every((g) => /^[a-z0-9_]+$/.test(g.khoa) && ['da_xac_nhan', 'chua_xac_nhan'].includes(g.trang_thai)) ? null : 'GHI_NHO_SAI');

export function moBoNho(file) {
  const tat = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  return {
    cua: (duAn) => tat[duAn] ?? {},
    /** Trả về việc đã làm: them, cap_nhat, cho_xac_nhan, tu_choi. */
    ghi(duAn, g, tinNhan, tin) {
      if (!coTrong(g.trich, tinNhan)) return 'tu_choi';
      const kho = (tat[duAn] ??= {}), cu = kho[g.khoa]; let viec = 'them';
      if (!cu) kho[g.khoa] = { gia_tri: g.gia_tri, trang_thai: g.trang_thai, trich: g.trich, tin, gia_tri_cu: [] };
      // Điều chưa chốt không được đè lên điều đã chốt.
      else if (g.trang_thai === 'chua_xac_nhan' && cu.trang_thai === 'da_xac_nhan') { cu.dang_cho_xac_nhan = { gia_tri: g.gia_tri, trich: g.trich, tin }; viec = 'cho_xac_nhan'; }
      else { kho[g.khoa] = { gia_tri: g.gia_tri, trang_thai: g.trang_thai, trich: g.trich, tin, gia_tri_cu: cu.gia_tri === g.gia_tri ? cu.gia_tri_cu : [...cu.gia_tri_cu, { gia_tri: cu.gia_tri, trang_thai: 'da_thay_doi', tin: cu.tin }] }; viec = 'cap_nhat'; }
      mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, `${JSON.stringify(tat, null, 1)}\n`);
      return viec;
    },
  };
}
export async function troChuyen(duAn, tinNhan, tin, { mt, boNho }) {
  const nguCanh = { du_an: duAn, ghi_nho: boNho.cua(duAn), tai_lieu: tim(duAn, tinNhan, { k: 2 }), tin_nhan: tinNhan };
  const d = await mt.goi({ vai: 'bo_nho', system: PROMPT, user: JSON.stringify(nguCanh, null, 1), kiem });
  const biet = new Set([...Object.keys(nguCanh.ghi_nho), ...nguCanh.tai_lieu.map((t) => t.id), ...d.ghi_nho.map((g) => g.khoa)]);
  const viec = d.ghi_nho.map((g) => ({ khoa: g.khoa, viec: boNho.ghi(duAn, g, tinNhan, tin) }));
  mt.ghi({ event: 'tra_loi', tin, du_an: duAn, tai_lieu: nguCanh.tai_lieu.map((t) => t.id), tra_loi: d.tra_loi, nguon: d.nguon, nguon_la: d.nguon.filter((n) => !biet.has(n)), ghi_nho: viec });
  return { ...d, nguCanh };
}
