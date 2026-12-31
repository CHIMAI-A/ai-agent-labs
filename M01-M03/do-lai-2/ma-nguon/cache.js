export class BoNhoDem {
  constructor({ toiDa, hanMs, dongHo = Date.now }) {
    Object.assign(this, { toiDa, hanMs, dongHo });
    this.muc = new Map(); // thứ tự trong Map là thứ tự đọc, đầu là lâu nhất
    this.dangTao = new Map();
  }

  #hetHan(m) { return this.dongHo() >= m.han; }

  doc(khoa) {
    const m = this.muc.get(khoa);
    if (!m) return undefined;
    this.muc.delete(khoa);
    if (this.#hetHan(m)) return undefined;
    this.muc.set(khoa, { ...m, han: this.dongHo() + this.hanMs });
    return m.giaTri;
  }

  ghi(khoa, giaTri) {
    if (this.muc.size >= this.toiDa) this.#boMot();
    this.muc.delete(khoa);
    this.muc.set(khoa, { giaTri, han: this.dongHo() + this.hanMs });
  }

  #boMot() {
    for (const [k, m] of this.muc) if (this.#hetHan(m)) { this.muc.delete(k); return; }
    this.muc.delete(this.muc.keys().next().value);
  }

  async layHoacTao(khoa, tao) {
    const co = this.doc(khoa);
    if (co) return co;
    if (this.dangTao.has(khoa)) return this.dangTao.get(khoa);
    const p = (async () => {
      const giaTri = await tao(khoa);
      this.ghi(khoa, giaTri);
      this.dangTao.delete(khoa);
      return giaTri;
    })();
    this.dangTao.set(khoa, p);
    return p;
  }

  xoaTheoDau(dau) {
    for (const k of [...this.muc.keys()]) if (k.startsWith(dau)) this.muc.delete(k);
  }
}
