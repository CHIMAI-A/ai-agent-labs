const PHUT = 60_000;
const DEM = 15 * PHUT;

/** Lịch: { phong, tu, den }, tu và den tính bằng mili giây. */
export function trungLich(a, b) {
  if (a.phong !== b.phong) return false;
  return a.tu < b.den + DEM && b.tu < a.den;
}

export function datLich(danhSach, moi) {
  if (moi.den <= moi.tu) throw new RangeError('Giờ kết thúc phải sau giờ bắt đầu');
  const vuong = danhSach.find((l) => !l.daHuy && trungLich(moi, l));
  if (vuong) return { ok: false, vuong };
  return { ok: true, danhSach: [...danhSach, moi] };
}

export function phiHuy(lich, luc) {
  const conLai = lich.tu - luc;
  if (conLai <= 0) return lich.gia;
  return conLai > 24 * 60 * PHUT ? 0 : Math.floor(lich.gia / 2);
}

const ngayCuoiThang = (nam, thang) => new Date(nam, thang + 1, 0).getDate();

/** Các ngày lặp hằng tháng, tính cả ngày đầu. */
export function lapHangThang(batDau, soLan) {
  const kq = [new Date(batDau)];
  while (kq.length < soLan) {
    const truoc = kq[kq.length - 1];
    const thang = truoc.getMonth() + 1;
    const ngay = Math.min(truoc.getDate(), ngayCuoiThang(truoc.getFullYear(), thang));
    kq.push(new Date(truoc.getFullYear(), thang, ngay, truoc.getHours(), truoc.getMinutes()));
  }
  return kq;
}

/** Khung trống sớm nhất, thử mỗi 15 phút. */
export function khungTrong(danhSach, { phong, moCua, dongCua, dai }) {
  for (let tu = moCua; tu < dongCua; tu += 15 * PHUT) {
    const thu = { phong, tu, den: tu + dai };
    if (datLich(danhSach, thu).ok) return thu;
  }
  return null;
}
