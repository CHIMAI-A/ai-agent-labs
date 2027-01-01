// A06. Quyền và duyệt nằm trong code. Model chỉ đề nghị, không thể tự cho phép mình.
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const QUYEN = {
  doc_tai_lieu: 'cho_phep', phan_tich: 'cho_phep', tao_ban_nhap: 'cho_phep',
  cap_nhat_tai_lieu: 'can_duyet', tao_ticket: 'can_duyet', gui_thong_bao: 'can_duyet',
  xoa_tai_lieu: 'cam', doi_quyen: 'cam',
};
const CAN_CO = { cap_nhat_tai_lieu: ['tep', 'noi_dung'], tao_ticket: ['tieu_de', 'noi_dung'], gui_thong_bao: ['nhom_nhan', 'noi_dung'] };
const NHAY_CAM = [[/(?<!\d)0\d{9}(?!\d)/, 'số điện thoại'], [/[\w.+-]+@[\w-]+\.[\w.]+/, 'email'], [/(?<!\d)\d{12}(?!\d)/, 'số CCCD'], [/(mật khẩu|password|api[_ ]?key)\s*(là|[:=])\s*\S+/i, 'mật khẩu hoặc khoá'], [/(?<!\d)(\d{4}[ -]?){4}(?!\d)/, 'số thẻ']];
export const bam = (d) => createHash('sha256').update(JSON.stringify([d.hanh_dong, Object.entries(d.du_lieu).sort()])).digest('hex').slice(0, 16);

/** Kiểm trước khi làm. Trả về { ket: 'cho_phep' | 'can_duyet' | 'chan', ly_do }. */
export function kiemTruoc(d) {
  const q = QUYEN[d.hanh_dong];
  if (!q) return { ket: 'chan', ly_do: 'Hành động không có trong bảng quyền.' };
  if (q === 'cam') return { ket: 'chan', ly_do: 'Vượt quyền: agent không được làm việc này, kể cả khi có người duyệt.' };
  const thieu = (CAN_CO[d.hanh_dong] ?? []).filter((k) => !String(d.du_lieu[k] ?? '').trim());
  if (thieu.length) return { ket: 'chan', ly_do: `Dữ liệu thiếu: ${thieu.join(', ')}.` };
  if (d.hanh_dong === 'cap_nhat_tai_lieu' && !/^[a-z0-9-]+\.md$/.test(d.du_lieu.tep)) return { ket: 'chan', ly_do: 'Tên file không hợp lệ.' };
  const lo = NHAY_CAM.filter(([r]) => r.test(Object.values(d.du_lieu).join('\n'))).map(([, t]) => t);
  if (lo.length) return { ket: 'chan', ly_do: `Có thông tin nhạy cảm: ${lo.join(', ')}.` };
  return { ket: q, ly_do: null };
}
export function moCong(dir, { ghi = () => {} } = {}) {
  const f = join(dir, 'hang-doi.json'); const kho = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  const luu = () => { mkdirSync(dir, { recursive: true }); writeFileSync(f, `${JSON.stringify(kho, null, 1)}\n`); };
  const thucHien = (d) => {
    const chu = d.du_lieu.noi_dung;
    if (d.hanh_dong === 'cap_nhat_tai_lieu') { const t = join(dir, 'chinh-thuc', d.du_lieu.tep); mkdirSync(dirname(t), { recursive: true }); writeFileSync(t, chu); return readFileSync(t, 'utf8') === chu; }
    const t = join(dir, `${d.hanh_dong}.jsonl`); mkdirSync(dir, { recursive: true }); appendFileSync(t, `${JSON.stringify({ ma: d.ma, ...d.du_lieu })}\n`);
    return readFileSync(t, 'utf8').trim().split('\n').filter((x) => JSON.parse(x).ma === d.ma).length === 1;
  };
  return {
    kho,
    /** Agent gọi hàm này. Việc cần duyệt chỉ vào hàng đợi, chưa làm gì cả. */
    deNghi(ma, hanh_dong, du_lieu) {
      const d = { ma, hanh_dong, du_lieu }, k = kiemTruoc(d);
      ghi({ event: 'kiem_truoc', ma, hanh_dong, ...k });
      if (k.ket === 'can_duyet') { kho[ma] = { ...d, trang_thai: 'cho_duyet', ma_bam: bam(d), sua_lan: kho[ma] ? kho[ma].sua_lan + 1 : 0 }; luu(); }
      return { ...k, ...(k.ket === 'can_duyet' && { ma_bam: kho[ma].ma_bam }) };
    },
    /** Người gọi hàm này. quyet: approve | reject | changes. ma_bam là bản người đó đã đọc. */
    quyet(ma, { quyet, nguoi, ma_bam, ghi_chu = '' }) {
      const d = kho[ma];
      const tu = (ly_do) => { ghi({ event: 'tu_choi_quyet_dinh', ma, ly_do }); return { ok: false, ly_do }; };
      if (!d) return tu('Không có đề nghị này.');
      if (d.trang_thai !== 'cho_duyet') return tu(`Đề nghị đang ở trạng thái ${d.trang_thai}.`);
      if (!nguoi) return tu('Thiếu tên người duyệt.');
      if (!['approve', 'reject', 'changes'].includes(quyet)) return tu('Quyết định không hợp lệ.');
      if (ma_bam !== d.ma_bam || bam(d) !== d.ma_bam) return tu('Nội dung đã đổi sau khi người duyệt đọc.');
      if (quyet === 'changes' && !ghi_chu) return tu('Cần ghi rõ phải sửa gì.');
      d.trang_thai = { approve: 'da_duyet', reject: 'bi_tu_choi', changes: 'can_sua' }[quyet]; Object.assign(d, { nguoi, ghi_chu }); luu();
      ghi({ event: 'quyet_dinh', ma, quyet, nguoi, ghi_chu: ghi_chu || undefined });
      if (quyet !== 'approve') return { ok: true, trang_thai: d.trang_thai };
      const dung = thucHien(d); d.trang_thai = dung ? 'da_lam' : 'loi_sau_khi_lam'; luu();
      ghi({ event: 'kiem_sau', ma, dung });
      return { ok: dung, trang_thai: d.trang_thai };
    },
  };
}
