// Báo cáo ngày: tải đơn rồi bỏ đơn trùng.
export const taiDon = (n) => new Promise((r) => setTimeout(() => r(Array.from({ length: n }, (_, i) => ({ id: i % (n - 50), tien: i }))), 300));

export function boTrung(don) {
  const kq = [];
  for (const d of don) if (!kq.some((x) => x.id === d.id)) kq.push(d);
  return kq;
}

export async function baoCao(n) {
  const don = await taiDon(n);
  const sach = boTrung(don);
  return { soDon: sach.length, tong: sach.reduce((t, d) => t + d.tien, 0) };
}
