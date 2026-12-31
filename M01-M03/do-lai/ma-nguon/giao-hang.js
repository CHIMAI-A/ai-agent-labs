const GIO_CHOT = 16;

const khoaNgay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const congNgay = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function ngayTinh(luc) {
  const sangMai = luc.getHours() > GIO_CHOT;
  return congNgay(luc, sangMai ? 1 : 0);
}

export function ngayLamViecKe(ngay, le = []) {
  let d = congNgay(ngay, 1);
  if (d.getDay() === 0) d = congNgay(d, 1);
  if (le.includes(khoaNgay(d))) d = congNgay(d, 1);
  return d;
}

export function ngayGiao(luc, soNgay, le = []) {
  let d = ngayTinh(luc);
  for (let i = 0; i < soNgay; i++) d = ngayLamViecKe(d, le);
  return khoaNgay(d);
}

export function phiGiao({ tong, congKenh, canNang }) {
  if (tong >= 500_000) return 0;
  const coBan = canNang <= 2 ? 20_000 : 20_000 + Math.ceil(canNang - 2) * 5_000;
  return congKenh ? coBan + 50_000 : coBan;
}

export function lichTuan(batDau) {
  const ds = [];
  for (let i = 0; i < 7; i++) {
    ds.push(khoaNgay(batDau));
    batDau.setDate(batDau.getDate() + 1);
  }
  return ds;
}
