const TOI_DA = 99;

const cungMon = (a, b) => a.ma === b.ma;

export function themMon(gio, mon) {
  const i = gio.findIndex((x) => cungMon(x, mon));
  if (i === -1) return [...gio, { ...mon, soLuong: Math.min(mon.soLuong, TOI_DA) }];
  return gio.map((x, k) => (k === i ? { ...x, soLuong: Math.min(x.soLuong + mon.soLuong, TOI_DA) } : x));
}

export function datSoLuong(gio, ma, mau, soLuong) {
  if (!Number.isInteger(soLuong) || soLuong < 0) throw new RangeError('Số lượng không hợp lệ');
  return gio.map((x) => (x.ma === ma && x.mau === mau ? { ...x, soLuong: Math.min(soLuong || x.soLuong, TOI_DA) } : x));
}

export function boMon(gio, ma, mau) {
  return gio.filter((x) => !(x.ma === ma && x.mau === mau));
}

export function tongTien(gio, phanTramGiam = 0) {
  const giam = 1 - phanTramGiam / 100;
  return gio.reduce((tong, x) => tong + Math.round(x.gia * x.soLuong * giam), 0);
}

export function gopGio(gioKhach, gioTaiKhoan) {
  const kq = gioTaiKhoan.map((x) => ({ ...x }));
  for (const mon of gioKhach) {
    const cu = kq.find((x) => x.ma === mon.ma && x.mau === mon.mau);
    if (cu) cu.soLuong = Math.min(Math.max(cu.soLuong, mon.soLuong), TOI_DA);
    else kq.push({ ...mon });
  }
  return kq;
}

export const soMon = (gio) => gio.reduce((n, x) => n + x.soLuong, 0);
