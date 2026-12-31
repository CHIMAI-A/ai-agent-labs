const chuan = (ma) => ma.trim().toUpperCase();

export class SoKhuyenMai {
  constructor(danhSach) {
    this.theoMa = new Map(danhSach.map((k) => [chuan(k.ma), k]));
    this.daDung = new Map();
  }

  tim(ma) {
    return this.theoMa.get(chuan(ma)) ?? null;
  }

  ghiDaDung(ma, maNguoi) {
    const khoa = `${ma}|${maNguoi}`;
    this.daDung.set(khoa, (this.daDung.get(khoa) ?? 0) + 1);
  }

  conLuot(ma, maNguoi) {
    const k = this.tim(ma);
    if (!k) return false;
    return (this.daDung.get(`${chuan(ma)}|${maNguoi}`) ?? 0) < (k.luotMoiNguoi ?? 1);
  }
}

/** batDau, ketThuc: Date lúc 00:00 của ngày đó, theo giờ máy. */
export function conHieuLuc(k, luc) {
  return luc >= k.batDau && luc <= k.ketThuc;
}

function mucGiam(k, soTien) {
  const giam = k.loai === 'phanTram' ? Math.floor((soTien * k.giaTri) / 100) : k.giaTri;
  return Math.min(giam, k.toiDa ?? Infinity, soTien);
}

export function apDung(so, cacMa, tienHang, luc) {
  const nhomDaDung = new Set();
  const chiTiet = [];
  let con = tienHang;
  for (const ma of cacMa) {
    const k = so.tim(ma);
    if (!k || !conHieuLuc(k, luc)) continue;
    if (k.nhom && nhomDaDung.has(k.nhom)) continue;
    if (con < (k.donToiThieu ?? 0)) continue;
    const giam = Math.min(mucGiam(k, con), Math.floor(tienHang * 0.5));
    if (k.nhom) nhomDaDung.add(k.nhom);
    con -= giam;
    chiTiet.push({ ma: chuan(ma), giam });
  }
  return { phaiTra: con, tongGiam: tienHang - con, chiTiet };
}
