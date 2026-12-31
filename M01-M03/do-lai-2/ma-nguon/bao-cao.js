const NGAY = 86_400_000;

/** luc: mili giây UTC. Trả 'YYYY-MM-DD'. */
export const ngayCua = (luc) => new Date(luc).toISOString().slice(0, 10);

/** don: { tien, luc, hoan: [{ tien, luc }] }. tuNgay, denNgay: 'YYYY-MM-DD', tính cả hai đầu. */
export function doanhThuTheoNgay(cacDon, tuNgay, denNgay) {
  const kq = {};
  for (let t = Date.parse(tuNgay); t <= Date.parse(denNgay); t += NGAY) kq[new Date(t).toISOString().slice(0, 10)] = 0;
  for (const d of cacDon) {
    const ngay = ngayCua(d.luc);
    if (ngay in kq) kq[ngay] += d.tien;
    for (const h of d.hoan ?? []) if (ngay in kq) kq[ngay] -= h.tien;
  }
  return kq;
}

export function mucTang(kyNay, kyTruoc) {
  if (kyTruoc === 0) return null;
  return Math.round(((kyNay - kyTruoc) / Math.abs(kyTruoc)) * 1000) / 10;
}

export function trungVi(so) {
  if (!so.length) return null;
  const xep = [...so].sort();
  const giua = Math.floor(xep.length / 2);
  return xep.length % 2 ? xep[giua] : (xep[giua - 1] + xep[giua]) / 2;
}

export function topN(danhSach, n) {
  const xep = [...danhSach].sort((a, b) => b.diem - a.diem);
  let hang = 0, truoc;
  return xep.map((x, i) => {
    if (x.diem !== truoc) { hang = i + 1; truoc = x.diem; }
    return { ...x, hang };
  }).slice(0, n);
}

/** Chia phần trăm sao cho tổng đúng 100. */
export function chiaPhanTram(so) {
  const tong = so.reduce((a, b) => a + b, 0);
  if (!tong) return so.map(() => 0);
  const tho = so.map((x) => (x / tong) * 100);
  const san = tho.map(Math.floor);
  const thieu = 100 - san.reduce((a, b) => a + b, 0);
  tho.map((x, i) => [x - san[i], i]).sort((a, b) => b[0] - a[0]).slice(0, thieu).forEach(([, i]) => san[i]++);
  return san;
}
