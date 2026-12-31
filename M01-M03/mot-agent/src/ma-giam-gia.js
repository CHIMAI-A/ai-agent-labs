const LOAI_HOP_LE = ['phan_tram', 'so_tien'];

export function apDungMa(tong, ma, luc) {
  if (!Number.isInteger(tong) || tong < 0) {
    throw new TypeError('tong phải là số nguyên từ 0 trở lên');
  }
  if (ma === null) return { giam: 0, conLai: tong };
  if (!LOAI_HOP_LE.includes(ma.loai)) {
    throw new TypeError(`loai không hợp lệ: ${ma.loai}`);
  }

  const { loai, giaTri, toiThieu = 0, toiDa = Infinity, hetHan } = ma;
  // hetHan không đọc được cho ra NaN, so sánh sai nên coi như hết hạn.
  const conHan = hetHan === undefined || luc.getTime() <= Date.parse(hetHan);
  if (tong < toiThieu || !conHan) return { giam: 0, conLai: tong };

  const giamGoc = loai === 'phan_tram' ? Math.floor((tong * giaTri) / 100) : giaTri;
  const giam = Math.min(giamGoc, toiDa, tong);
  return { giam, conLai: tong - giam };
}
