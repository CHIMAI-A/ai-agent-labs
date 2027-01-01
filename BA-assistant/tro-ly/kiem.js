// node tro-ly/kiem.js <ket-qua.json> <thư mục ra>
// Dùng khi trò chuyện thật trong Claude Code: kiểm câu trích, kiểm chất lượng, kiểm đường đi của quy trình, rồi xuất tài liệu.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { kiemSpec, locStory } from '../nang-cap/chot.js';
import { coTrong, kiemKhuon } from '../src/chung.js';
import { TANG } from './prompt.js';
import { xuatTaiLieu } from './tai-lieu.js';
import { loiChatLuong } from './tro-ly.js';

export function kiemBai(d, { ve = kiemSpec } = {}) {
  const khuon = kiemKhuon(d, { yeu_cau: 'string', hieu_la: 'string', so_luot_hoi: 'number', loi_khach: 'array', da_biet: 'array', gia_dinh: 'array', user_stories: 'array', acceptance_criteria: 'array', cau_hoi: 'array', khong_ap_dung: 'array' });
  if (khuon) return { loi: [khuon] };
  const khach = d.loi_khach.join('\n'), loi = [], tot = (b) => TANG[b.tang] && coTrong(b.trich, khach);
  for (const b of d.da_biet) if (!tot(b)) loi.push(`da_biet "${b.noi_dung}": câu trích không có trong lời khách, hoặc sai tên tầng`);
  const bai = locStory({ ...d, acceptance_criteria: d.acceptance_criteria.map((a) => ({ ...a, noi_dung: `Nếu ${a.given}, khi ${a.when}, thì ${a.then}` })) }, khach);
  for (const a of d.acceptance_criteria) if (!bai.acceptance_criteria.some((x) => x.id === a.id)) loi.push(`${a.id}: câu trích không có trong lời khách, đã chuyển thành câu hỏi`);
  loi.push(...loiChatLuong(d));
  let qt = d.quy_trinh ? { khong_can_cu: [], lo_hong: [], ...d.quy_trinh } : null;
  if (qt) {
    const s = ve(qt.spec);
    if (s) { loi.push(`quy trình: ${s}`); qt = null; } else {
      const ns = qt.spec.pools.flatMap((p) => p.nodes ?? []);
      qt.khong_can_cu = ns.filter((n) => /task/i.test(n.type) && !qt.spec.can_cu.some((c) => c.id === n.id && coTrong(c.trich, khach))).map((n) => n.name);
      for (const l of qt.lo_hong) if (!ns.some((n) => n.name === l.cho)) loi.push(`lỗ hổng "${l.cho}": không có bước này trong quy trình`);
    }
  }
  return { loi, kq: { ...bai, da_biet: d.da_biet.filter(tot), quy_trinh: qt, con_loi: loi } };
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [vao, ra] = process.argv.slice(2), { loi, kq } = kiemBai(JSON.parse(readFileSync(resolve(vao), 'utf8')));
  if (kq) xuatTaiLieu(kq, resolve(ra));
  console.log(loi.length ? `Còn ${loi.length} chỗ cần xem:\n- ${loi.join('\n- ')}` : 'Đạt các chốt của chương trình.');
  console.log(kq ? `Tài liệu: ${resolve(ra, 'tai-lieu.md')}` : 'Chưa xuất được tài liệu, sửa khuôn JSON trước.');
}
