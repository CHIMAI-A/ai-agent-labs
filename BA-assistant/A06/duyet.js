// Người duyệt dùng: node A06/duyet.js xem | node A06/duyet.js <mã> approve|reject|changes <mã băm> --nguoi <tên> [--ghi-chu "..."]
import { parseArgs } from 'node:util';
import { goc } from '../src/chung.js';
import { moCong } from './quyen.js';
const { positionals: [ma, quyet, ma_bam], values: v } = parseArgs({ allowPositionals: true, options: { nguoi: { type: 'string' }, 'ghi-chu': { type: 'string' } } });
const cong = moCong(goc('A06/ket-qua'));
console.log(ma === 'xem' || !ma ? Object.values(cong.kho).map((d) => `${d.ma} ${d.hanh_dong} ${d.trang_thai} ${d.ma_bam}\n${d.du_lieu.noi_dung}\n`).join('\n') : cong.quyet(ma, { quyet, ma_bam, nguoi: v.nguoi, ghi_chu: v['ghi-chu'] }));
