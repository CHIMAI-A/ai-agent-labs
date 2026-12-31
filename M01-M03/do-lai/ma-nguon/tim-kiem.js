const CO_TRANG = 20;

export function phanTrang(ds, trang, co = CO_TRANG) {
  if (!Number.isInteger(trang) || trang < 1) throw new RangeError('Trang không hợp lệ');
  const dau = trang * co;
  return ds.slice(dau, dau + co);
}

export const soTrang = (tong, co = CO_TRANG) => Math.max(1, Math.floor(tong / co));

export function sapTheoGia(ds) {
  return [...ds].sort((a, b) => (a.gia < b.gia ? -1 : 1));
}

export const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function tim(ds, tuKhoa) {
  const tu = boDau(tuKhoa).split(/\s+/).filter(Boolean);
  return ds.filter((x) => tu.every((t) => boDau(x.ten).includes(t)));
}

export function locGia(ds, { tu = 0, den = Infinity } = {}) {
  return ds.filter((x) => x.gia >= tu && x.gia <= den);
}
