// node A07/chay.js: Supervisor giao việc cho 3 agent con, kiểm và tổng hợp.
import { ghiFile, kiemKhuon, moiTruong, moVet, quaFile, tim } from '../src/chung.js';
import { chayTho, hop, raMarkdown, tongHop } from '../src/tho.js';
const AGENT = { nghiep_vu: 'Requirement Analyst, phân tích yêu cầu', quy_tac: 'Business Rule Analyst, xác định quy tắc nghiệp vụ', tieu_chi: 'QA Analyst, viết acceptance criteria' };
const SUP = `Bạn là Supervisor của một nhóm BA. Đọc yêu cầu và giao việc cho agent con. Mỗi phiếu giao việc phải đủ để agent con tự làm mà không hỏi lại: nhiệm vụ, phạm vi, đầu ra mong đợi. Không tự phân tích thay agent con.
Agent con:\n${Object.entries(AGENT).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Chỉ trả JSON: {"giao_viec":[{"agent":"...","nhiem_vu":"...","pham_vi":"...","dau_ra":"..."}]}`;
const yc = 'Shop Mây muốn khách tự huỷ đơn trên website. Khách chỉ huỷ được khi đơn chưa giao cho bên vận chuyển. Huỷ xong thì hàng quay lại kho và khách nhận email xác nhận. Đơn đã chuyển khoản thì được hoàn tiền. Mỗi lần huỷ khách phải chọn một lý do. Nhân viên xem được danh sách đơn bị huỷ và lý do.';
const vet = moVet('A07/log.jsonl', { ten: 'A07', dauVao: yc }); const mt = moiTruong(quaFile(hop), vet);
const { giao_viec } = await mt.goi({ vai: 'supervisor', system: SUP, user: yc, kiem: (d) => kiemKhuon(d, { giao_viec: 'array' }) ?? (d.giao_viec.length && d.giao_viec.every((g) => AGENT[g.agent] && g.nhiem_vu && g.pham_vi && g.dau_ra) && new Set(d.giao_viec.map((g) => g.agent)).size === d.giao_viec.length ? null : 'GIAO_VIEC_SAI') });
const phieu = Object.fromEntries(giao_viec.map((g) => [g.agent, g])); const phan = {}, hong = [];
const lam = async (vai, them) => {
  if (!phieu[vai]) return;
  vet.ghi({ event: 'giao_viec', agent: vai, phieu: phieu[vai] });
  try { phan[vai] = await chayTho(vai, { phieu_giao_viec: phieu[vai], yeu_cau: yc, ...them }, mt); vet.ghi({ event: 'nhan_ket_qua', agent: vai, so_dong: phan[vai].ket_qua.length, cau_hoi: phan[vai].cau_hoi, bi_loai: phan[vai].bi_loai }); } catch (e) { hong.push(vai); vet.ghi({ event: 'agent_hong', agent: vai, loi: e.code }); }
};
// Hai việc độc lập chạy cùng lúc. QA cần kết quả của cả hai nên chạy sau.
await Promise.all([lam('nghiep_vu'), lam('quy_tac', { tai_lieu: tim('shop-may', 'hoàn tiền đơn hàng') })]);
await lam('tieu_chi', { ket_qua_truoc: { nghiep_vu: phan.nghiep_vu?.ket_qua, quy_tac: phan.quy_tac?.ket_qua } });
const d = await tongHop(yc, phan, hong, mt);
vet.ghi({ event: 'ket_thuc', token: mt.ns.daDung, hong });
ghiFile('A07/ket-qua/phan-tung-agent.json', phan); ghiFile('A07/ket-qua/tai-lieu.md', raMarkdown(d)); console.log(raMarkdown(d));
