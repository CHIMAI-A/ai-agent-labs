export function calc(items) {
  return items.reduce((tong, x) => tong + x.gia * x.soLuong, 0);
}
