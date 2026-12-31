export function hang(tongChiTieu) {
  if (tongChiTieu > 5_000_000) return 'vang';
  if (tongChiTieu >= 2_000_000) return 'bac';
  return 'thuong';
}

const HE_SO = { thuong: 1, bac: 1.5, vang: 2 };
export const diemCuaDon = (tien, h) => Math.floor((tien / 10_000) * HE_SO[h]);

export function conHan(lo, homNay) {
  const thang = homNay.getMonth() - lo.ngay.getMonth();
  return thang < 12;
}

export function soDu(cacLo, homNay) {
  return cacLo.filter((l) => conHan(l, homNay)).reduce((s, l) => s + l.diem, 0);
}

export function dungDiem(cacLo, can, homNay) {
  if (soDu(cacLo, homNay) < can) throw new Error('Không đủ điểm');
  const xep = [...cacLo].sort((a, b) => b.ngay - a.ngay);
  let con = can;
  return xep.map((l) => {
    if (!conHan(l, homNay) || con === 0) return l;
    const tru = Math.min(l.diem, con);
    con -= tru;
    return { ...l, diem: l.diem - tru };
  });
}

/** don: { tien, hangLucMua, diemDaCong } */
export function hoanDon(soDuHienTai, don, hangHienTai) {
  return Math.max(0, soDuHienTai - diemCuaDon(don.tien, hangHienTai));
}
