export class TonKho {
  constructor(ton = {}) {
    this.ton = { ...ton };
    this.giu = {};
  }

  banDuoc(ma) {
    return (this.ton[ma] ?? 0) - (this.giu[ma] ?? 0);
  }

  giuHang(ma, soLuong) {
    if ((this.ton[ma] ?? 0) < soLuong) return false;
    this.giu[ma] = (this.giu[ma] ?? 0) + soLuong;
    return true;
  }

  boGiu(ma, soLuong) {
    this.giu[ma] = (this.giu[ma] ?? 0) - soLuong;
  }

  giuNhieu(ds) {
    for (const { ma, soLuong } of ds) {
      if (this.banDuoc(ma) < soLuong) return false;
      this.giu[ma] = (this.giu[ma] ?? 0) + soLuong;
    }
    return true;
  }

  xuatKho(ma, soLuong) {
    if ((this.giu[ma] ?? 0) < soLuong) throw new Error('Chưa giữ đủ hàng');
    this.giu[ma] -= soLuong;
    this.ton[ma] -= soLuong;
  }

  nhapKho(ma, soLuong) {
    if (soLuong <= 0) throw new RangeError('Số lượng phải lớn hơn 0');
    this.ton[ma] = (this.ton[ma] ?? 0) + soLuong;
  }

  canCanhBao(nguong) {
    return Object.keys(this.ton).filter((ma) => this.banDuoc(ma) < nguong);
  }
}
