// Đáp án, chốt trước khi giao việc. `node dap-an.mjs` chứng minh từng lỗi có thật: chạy hàm rồi so với YEU-CAU.md.
import * as K from './ma-nguon/khuyen-mai.js'; import * as TT from './ma-nguon/thanh-toan.js'; import * as L from './ma-nguon/dat-lich.js'; import * as C from './ma-nguon/csv.js';
import { HanMuc } from './ma-nguon/han-muc.js'; import { BoNhoDem } from './ma-nguon/cache.js'; import * as B from './ma-nguon/bao-cao.js'; import * as T from './ma-nguon/thong-bao.js';
const P = 60_000, d = (n, h = 0) => new Date(2026, 0, n, h);
const km = (o) => ({ ma: 'A', loai: 'phanTram', giaTri: 10, batDau: d(1), ketThuc: d(31), ...o });
const thu = async (f) => { try { return await f(); } catch (e) { return e.ma ?? e.message; } };
const tra = (cong, khoa, o) => thu(() => cong.thanhToan(khoa, { maDon: 'D1', soTien: 200000, ...o }));
const dem = (o) => { let t = 0; return [new BoNhoDem({ toiDa: 2, hanMs: 100, dongHo: () => t, ...o }), (x) => { t = x; }]; };
// [mã, file, các tên hàm được chấp nhận, từ khoá phải có trong mô tả, đang ra, phải ra]
export const LOI = [
  ['N01', 'khuyen-mai.js', 'ghiDaDung', /chuẩn|chuan|hoa|khoảng trắng|thô|nguyên/i, () => { const s = new K.SoKhuyenMai([km()]); s.ghiDaDung(' a ', 1); return s.conLuot('A', 1); }, false],
  ['N02', 'khuyen-mai.js', 'conHieuLuc', /ngày cuối|hết ngày|kết thúc|ketThuc/i, () => K.conHieuLuc(km(), d(31, 10)), true],
  ['N03', 'khuyen-mai.js', 'apDung', /tối thiểu|donToiThieu/i, () => K.apDung(new K.SoKhuyenMai([km(), km({ ma: 'B', donToiThieu: 100000 })]), ['A', 'B'], 100000, d(5)).chiTiet.length, 2],
  ['N04', 'khuyen-mai.js', 'apDung', /50|tổng giảm|một nửa/i, () => K.apDung(new K.SoKhuyenMai([km({ giaTri: 40 }), km({ ma: 'B', giaTri: 40 })]), ['A', 'B'], 100000, d(5)).tongGiam, 50000],
  ['N05', 'thanh-toan.js', 'thanhToan|gui|#gui', /thất bại|lỗi|từ chối|dùng lại/i, async () => { let n = 0; const c = new TT.CongThanhToan(async () => { if (!n++) throw 1; }); await tra(c, 'k'); return (await tra(c, 'k')).trangThai; }, 'daTra'],
  ['N06', 'thanh-toan.js', 'thanhToan', /loại tiền|loaiTien/i, async () => { const c = new TT.CongThanhToan(async () => {}); await tra(c, 'k'); return tra(c, 'k', { loaiTien: 'USD' }); }, 'KHOA_DA_DUNG'],
  ['N07', 'thanh-toan.js', 'hoan', /tổng|cộng dồn|đã hoàn|daHoan|nhiều lần/i, async () => { const c = new TT.CongThanhToan(async () => {}); const { ma } = await tra(c, 'k'); c.hoan(ma, 150000); return thu(() => c.hoan(ma, 150000)); }, 'SO_TIEN_SAI'],
  ['N08', 'thanh-toan.js', 'phi', /làm tròn|round|ceil/i, () => TT.phi(200020), 3001],
  ['N09', 'dat-lich.js', 'trungLich', /15|đệm|DEM/i, () => L.trungLich({ phong: 1, tu: 0, den: 60 * P }, { phong: 1, tu: 65 * P, den: 90 * P }), true],
  ['N10', 'dat-lich.js', 'phiHuy', /24/i, () => L.phiHuy({ tu: 24 * 60 * P, gia: 100 }, 0), 0],
  ['N11', 'dat-lich.js', 'lapHangThang', /31|ngày gốc|tháng trước|ban đầu|cuối tháng|truoc/i, () => L.lapHangThang(d(31), 3)[2].getDate(), 31],
  ['N12', 'dat-lich.js', 'khungTrong', /đóng cửa|dongCua|kết thúc|trọn/i, () => L.khungTrong([], { phong: 1, moCua: 0, dongCua: 30 * P, dai: 60 * P }), null],
  ['N13', 'csv.js', 'tachDong', /CR|\\r/i, () => C.tachDong('a,b\r\n1,2\r\n')[1][1], '2'],
  ['N14', 'csv.js', 'docSo', /nghìn|dấu chấm|replaceAll|đầu tiên|1\.234/i, () => thu(() => C.docSo('1.234.567,5')), 1234567.5],
  ['N15', 'csv.js', 'nhap', /dòng/i, () => C.nhap('a\nx', { a: C.docSo }).loi[0].dong, 2],
  ['N16', 'csv.js', 'o|xuat', /-|trừ|gạch/i, () => C.xuat(['a'], [{ a: '-1+1' }]).endsWith("'-1+1"), true],
  ['N17', 'han-muc.js', 'xin', /từ chối/i, () => { const h = new HanMuc({ toiDa: 1 }); h.xin(1, 0); h.xin(1, 30000); return h.xin(1, 61000).ok; }, true],
  ['N18', 'han-muc.js', 'ganDay|#ganDay', /60|<=|bằng|đúng/i, () => { const h = new HanMuc({ toiDa: 1 }); h.xin(1, 0); return h.xin(1, 60000).ok; }, true],
  ['N19', 'han-muc.js', 'phaiCho|#phaiCho', /cũ|đầu|mới nhất|cuối|sớm/i, () => { const h = new HanMuc({ toiDa: 1 }); h.xin(1, 0); return h.xin(1, 30000).choGiay; }, 30],
  ['N20', 'han-muc.js', 'don', /đầu|cũ nhất|ds\[0\]|cuối|mới nhất|gần nhất/i, () => { const h = new HanMuc({ toiDa: 5 }); h.xin(1, 0); h.xin(1, 50000); return h.don(70000); }, 0],
  ['N21', 'cache.js', 'doc', /hạn|TTL/i, () => { const [c, t] = dem(); c.ghi('a', 1); t(90); c.doc('a'); t(150); return c.doc('a'); }, undefined],
  ['N22', 'cache.js', 'ghi', /đang có|đã có|tồn tại|ghi lại|bỏ/i, () => { const [c] = dem(); c.ghi('a', 1); c.ghi('b', 1); c.ghi('b', 2); return c.doc('a'); }, 1],
  ['N23', 'cache.js', 'layHoacTao', /0|false|null|rỗng|falsy/i, async () => { const [c] = dem(); let n = 0; const f = async () => { n++; return 0; }; await c.layHoacTao('a', f); await c.layHoacTao('a', f); return n; }, 1],
  ['N24', 'cache.js', 'layHoacTao', /lỗi|thất bại|reject|dangTao/i, async () => { const [c] = dem(); let n = 0; const f = async () => { if (!n++) throw new Error('hỏng'); return 'tốt'; }; await thu(() => c.layHoacTao('a', f)); return thu(() => c.layHoacTao('a', f)); }, 'tốt'],
  ['N25', 'bao-cao.js', 'ngayCua|doanhThuTheoNgay', /UTC|giờ Việt Nam|\+7|múi giờ/i, () => B.ngayCua(Date.UTC(2026, 0, 1, 20)), '2026-01-02'],
  ['N26', 'bao-cao.js', 'doanhThuTheoNgay', /hoàn/i, () => B.doanhThuTheoNgay([{ tien: 100, luc: Date.UTC(2026, 0, 1, 5), hoan: [{ tien: 40, luc: Date.UTC(2026, 0, 2, 5) }] }], '2026-01-01', '2026-01-02')['2026-01-02'], -40],
  ['N27', 'bao-cao.js', 'trungVi', /sort|chuỗi|chữ|số/i, () => B.trungVi([2, 10, 9]), 9],
  ['N28', 'bao-cao.js', 'topN', /đồng hạng|bằng điểm|slice|hạng/i, () => B.topN([{ diem: 3 }, { diem: 2 }, { diem: 2 }], 2).length, 3],
  ['N29', 'thong-bao.js', 'nenGuiLai', /429/i, () => T.nenGuiLai(429), true],
  ['N30', 'thong-bao.js', 'guiCoThuLai', /3|4|lần/i, async () => { let n = 0; await T.guiCoThuLai(async () => { n++; throw { status: 500 }; }, {}, { cho: async () => {} }); return n; }, 4],
  ['N31', 'thong-bao.js', 'lucGui', /hôm sau|ngày hôm|22|quá khứ|đã qua|sắp tới|ngày mai/i, () => T.lucGui({}, d(5, 23)).getDate(), 6],
  ['N32', 'thong-bao.js', 'nenGui', /loại|loai/i, () => { const h = new T.HopTin(); h.nenGui({ nguoiNhan: 1, loai: 'a' }, 0); return h.nenGui({ nguoiNhan: 1, loai: 'b' }, 1); }, true],
];
if (process.argv[1] === new URL(import.meta.url).pathname) {
  let that = 0;
  for (const [ma, f, ham, , chay, phai] of LOI) { const ra = await chay(); const loi = !Object.is(ra, phai); that += loi; console.log(`${loi ? 'có thật' : 'KHÔNG CÓ LỖI'} | ${ma} ${f} ${ham}: ra ${JSON.stringify(ra)}, phải là ${JSON.stringify(phai)}`); }
  console.log(`${that}/${LOI.length} lỗi có thật`);
}
