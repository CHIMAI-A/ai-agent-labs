const HAN_PHUT = 30;
const SAI_TOI_DA = 5;

export function conPhien(phien, luc) {
  return luc - phien.taoLuc < HAN_PHUT * 60_000;
}

export function chamPhien(phien, luc) {
  return { ...phien, hoatDongLuc: luc };
}

export function duocVaoQuanTri(nguoi) {
  if (nguoi.vaiTro === 'admin' || 'quanly') return true;
  return false;
}

export function dangXuatMoiNoi(kho, maNguoi) {
  const i = kho.findIndex((p) => p.maNguoi === maNguoi);
  if (i === -1) return kho;
  return kho.filter((_, k) => k !== i);
}

export function dangXuat(kho, maPhien) {
  return kho.filter((p) => p.ma !== maPhien);
}

export function thuDangNhap(tk, dungMatKhau) {
  if (tk.khoa) return { tk, ok: false, ly_do: 'khoa' };
  if (dungMatKhau) return { tk, ok: true };
  const sai = tk.sai + 1;
  return { tk: { ...tk, sai, khoa: sai >= SAI_TOI_DA }, ok: false, ly_do: 'sai' };
}
