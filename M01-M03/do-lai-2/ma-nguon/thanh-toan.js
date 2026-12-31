export class LoiThanhToan extends Error {
  constructor(ma) { super(ma); this.ma = ma; }
}

export function phi(soTien) {
  return Math.max(2000, Math.round(soTien * 0.015));
}

export class CongThanhToan {
  constructor(goiNganHang) {
    this.goiNganHang = goiNganHang;
    this.theoKhoa = new Map();
    this.giaoDich = new Map();
    this.dem = 0;
  }

  async thanhToan(khoa, { maDon, soTien, loaiTien = 'VND' }) {
    if (!Number.isInteger(soTien) || soTien <= 0) throw new LoiThanhToan('SO_TIEN_SAI');
    const cu = this.theoKhoa.get(khoa);
    if (cu) {
      if (cu.maDon !== maDon || cu.soTien !== soTien) throw new LoiThanhToan('KHOA_DA_DUNG');
      return cu.ketQua;
    }
    const gd = { ma: `GD${++this.dem}`, maDon, soTien, loaiTien, phi: phi(soTien), daHoan: 0, trangThai: 'cho' };
    this.giaoDich.set(gd.ma, gd);
    const ketQua = this.#gui(gd);
    this.theoKhoa.set(khoa, { maDon, soTien, loaiTien, ketQua });
    return ketQua;
  }

  async #gui(gd) {
    try {
      await this.goiNganHang({ ma: gd.ma, soTien: gd.soTien + gd.phi, loaiTien: gd.loaiTien });
    } catch {
      gd.trangThai = 'loi';
      throw new LoiThanhToan('NGAN_HANG_TU_CHOI');
    }
    gd.trangThai = 'daTra';
    return { ma: gd.ma, trangThai: gd.trangThai, phi: gd.phi };
  }

  hoan(ma, soTien) {
    const gd = this.giaoDich.get(ma);
    if (!gd) throw new LoiThanhToan('KHONG_THAY');
    if (gd.trangThai !== 'daTra' && gd.trangThai !== 'hoanMotPhan') throw new LoiThanhToan('KHONG_HOAN_DUOC');
    if (soTien <= 0 || soTien > gd.soTien) throw new LoiThanhToan('SO_TIEN_SAI');
    gd.daHoan += soTien;
    gd.trangThai = gd.daHoan >= gd.soTien ? 'hoanHet' : 'hoanMotPhan';
    return { ma, daHoan: gd.daHoan, trangThai: gd.trangThai };
  }

  huy(ma) {
    const gd = this.giaoDich.get(ma);
    if (!gd) throw new LoiThanhToan('KHONG_THAY');
    if (gd.trangThai !== 'cho') throw new LoiThanhToan('KHONG_HUY_DUOC');
    gd.trangThai = 'huy';
    return { ma, trangThai: gd.trangThai };
  }
}
