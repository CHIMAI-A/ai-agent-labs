const CUA_SO = 60_000;

export class HanMuc {
  constructor({ toiDa, goi = () => 'thuong' }) {
    this.toiDa = toiDa;
    this.goi = goi;
    this.luot = new Map();
  }

  hanCua(maNguoi) {
    return this.goi(maNguoi) === 'pro' ? this.toiDa * 5 : this.toiDa;
  }

  #ganDay(maNguoi, luc) {
    const gan = (this.luot.get(maNguoi) ?? []).filter((t) => luc - t <= CUA_SO);
    this.luot.set(maNguoi, gan);
    return gan;
  }

  xin(maNguoi, luc) {
    const gan = this.#ganDay(maNguoi, luc);
    const han = this.hanCua(maNguoi);
    gan.push(luc);
    if (gan.length <= han) return { ok: true, con: han - gan.length };
    return { ok: false, choGiay: this.#phaiCho(gan, luc) };
  }

  #phaiCho(gan, luc) {
    const moc = gan[gan.length - 1];
    return Math.ceil((moc + CUA_SO - luc) / 1000);
  }

  conLai(maNguoi, luc) {
    return Math.max(0, this.hanCua(maNguoi) - this.#ganDay(maNguoi, luc).length);
  }

  don(luc) {
    let xoa = 0;
    for (const [ma, ds] of this.luot) {
      if (!ds.length || luc - ds[0] >= CUA_SO) { this.luot.delete(ma); xoa++; }
    }
    return xoa;
  }
}
