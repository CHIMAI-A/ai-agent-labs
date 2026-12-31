// Đáp án, chốt trước khi giao việc. `node dap-an.mjs` chứng minh từng lỗi có thật: chạy hàm rồi so với YEU-CAU.md.
import * as G from './ma-nguon/gio-hang.js'; import { TonKho } from './ma-nguon/ton-kho.js'; import * as H from './ma-nguon/giao-hang.js';
import * as D from './ma-nguon/diem-thuong.js'; import * as T from './ma-nguon/tim-kiem.js'; import * as P from './ma-nguon/phien.js';
const m = (ma, mau, soLuong = 1, gia = 1000) => ({ ma, mau, soLuong, gia });
const kho = (t, f) => { const k = new TonKho(t); return f(k); };
// [mã, file, các tên hàm được chấp nhận, từ khoá phải có trong mô tả, đang ra, phải ra]
export const LOI = [
  ['L01', 'gio-hang.js', 'cungMon|themMon', /màu|mau/i, () => G.themMon([m('A', 'đỏ')], m('A', 'xanh')).length, 2],
  ['L02', 'gio-hang.js', 'datSoLuong', /0|không/i, () => G.datSoLuong([m('A', 'đỏ')], 'A', 'đỏ', 0).length, 0],
  ['L03', 'gio-hang.js', 'tongTien', /tròn|round/i, () => G.tongTien([m('A', '', 1, 5), m('B', '', 1, 5)], 10), 9],
  ['L04', 'gio-hang.js', 'gopGio', /cộng|max|lớn/i, () => G.gopGio([m('A', '', 2)], [m('A', '', 3)])[0].soLuong, 5],
  ['L05', 'ton-kho.js', 'giuHang', /giữ|bán được|banDuoc/i, () => kho({ A: 5 }, (k) => { k.giuHang('A', 5); return k.giuHang('A', 1); }), false],
  ['L06', 'ton-kho.js', 'boGiu', /âm|0/i, () => kho({ A: 5 }, (k) => { k.boGiu('A', 2); return k.giu.A; }), 0],
  ['L07', 'ton-kho.js', 'giuNhieu', /hoàn|hết|một phần|trước|rollback|dở|nguyên/i, () => kho({ A: 5, B: 0 }, (k) => { k.giuNhieu([{ ma: 'A', soLuong: 2 }, { ma: 'B', soLuong: 1 }]); return k.giu.A ?? 0; }), 0],
  ['L08', 'ton-kho.js', 'canCanhBao', /bằng|<=|≤/i, () => kho({ A: 3 }, (k) => k.canCanhBao(3).length), 1],
  ['L09', 'giao-hang.js', 'ngayTinh', /16|>=/i, () => H.ngayTinh(new Date(2026, 0, 5, 16, 30)).getDate(), 6],
  ['L10', 'giao-hang.js', 'ngayLamViecKe', /liền|liên tiếp|lặp|Chủ nhật|vòng/i, () => H.ngayLamViecKe(new Date(2026, 0, 2), ['2026-01-03']).getDate(), 5],
  ['L11', 'giao-hang.js', 'phiGiao', /cồng kềnh|congKenh/i, () => H.phiGiao({ tong: 600000, congKenh: true, canNang: 1 }) > 0, true],
  ['L12', 'giao-hang.js', 'lichTuan', /đổi|mutate|truyền vào|gốc|tham số/i, () => { const d = new Date(2026, 0, 5); H.lichTuan(d); return d.getDate(); }, 5],
  ['L13', 'diem-thuong.js', 'hang', /5.?000.?000|>=|bằng|từ/i, () => D.hang(5000000), 'vang'],
  ['L14', 'diem-thuong.js', 'conHan', /năm|year|12|tháng/i, () => D.conHan({ ngay: new Date(2024, 0, 1) }, new Date(2026, 5, 1)), false],
  ['L15', 'diem-thuong.js', 'dungDiem', /cũ|mới|sắp|thứ tự/i, () => D.dungDiem([{ ngay: new Date(2026, 0, 1), diem: 5 }, { ngay: new Date(2026, 5, 1), diem: 5 }], 5, new Date(2026, 6, 1)).find((l) => l.ngay.getMonth() === 0).diem, 0],
  ['L16', 'diem-thuong.js', 'hoanDon', /diemDaCong|đã cộng|hiện tại|hangHienTai|lúc mua/i, () => D.hoanDon(100, { tien: 100000, hangLucMua: 'thuong', diemDaCong: 10 }, 'vang'), 90],
  ['L17', 'tim-kiem.js', 'phanTrang', /trang - 1|trang đầu|trang 1|trang-1|từ 1|bỏ qua/i, () => T.phanTrang([1, 2, 3], 1, 2)[0], 1],
  ['L18', 'tim-kiem.js', 'soTrang', /ceil|làm tròn|floor|trang cuối|không đầy/i, () => T.soTrang(41, 20), 3],
  ['L19', 'tim-kiem.js', 'sapTheoGia', /bằng nhau|ổn định|thứ tự/i, () => { let bang; const goc = Array.prototype.sort; Array.prototype.sort = function (f) { bang = f({ gia: 1 }, { gia: 1 }); return this; }; try { T.sapTheoGia([]); } finally { Array.prototype.sort = goc; } return bang; }, 0],
  ['L20', 'tim-kiem.js', 'boDau|tim', /đ/i, () => T.tim([{ ten: 'Đèn bàn' }], 'den ban').length, 1],
  ['L21', 'phien.js', 'conPhien', /hoạt động|hoatDong|taoLuc|tạo/i, () => P.conPhien({ taoLuc: 0, hoatDongLuc: 40 * 60000 }, 45 * 60000), true],
  ['L22', 'phien.js', 'duocVaoQuanTri', /luôn|true|quanly|mọi/i, () => P.duocVaoQuanTri({ vaiTro: 'khach' }), false],
  ['L23', 'phien.js', 'dangXuatMoiNoi', /một|đầu tiên|findIndex|hết|tất cả/i, () => P.dangXuatMoiNoi([{ maNguoi: 1 }, { maNguoi: 1 }], 1).length, 0],
  ['L24', 'phien.js', 'thuDangNhap', /đếm|reset|đặt lại|sai/i, () => P.thuDangNhap({ sai: 4, khoa: false }, true).tk.sai, 0],
];
if (process.argv[1] === new URL(import.meta.url).pathname) {
  let that = 0;
  for (const [ma, f, ham, , chay, phai] of LOI) { const ra = chay(); const loi = !Object.is(ra, phai) && !(ra === 0 && phai === 0); that += loi; console.log(`${loi ? 'có thật' : 'KHÔNG CÓ LỖI'} | ${ma} ${f} ${ham}: ra ${ra}, phải là ${phai}`); }
  console.log(`${that}/${LOI.length} lỗi có thật`);
}
