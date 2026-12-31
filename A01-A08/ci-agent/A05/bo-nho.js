// Bộ nhớ dài hạn, dùng như tool. Mỗi người dùng một vùng riêng, cùng chủ đề thì cập nhật chứ không ghi chồng thêm.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BI_MAT = /sk-[\w-]{8,}|gh[pousr]_\w{10,}|AKIA\w{12,}|-----BEGIN|(password|mật khẩu|token|api[_ ]?key)\s*(là|is|[:=])/i;
export function boNho(dir, userId) {
  if (!/^[a-z0-9_-]{1,40}$/.test(userId)) throw new Error('userId không hợp lệ.'); // chặn đường dẫn kiểu ../nguoi-khac
  mkdirSync(dir, { recursive: true });
  const f = join(dir, `${userId}.json`);
  const doc = () => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {});
  return {
    nho({ topic, fact, source }, luc = new Date()) {
      if (!topic || !fact || !source) return { is_error: true, message: 'Cần topic, fact và source.' };
      if (BI_MAT.test(`${topic} ${fact} ${source}`)) return { is_error: true, message: 'Không lưu mật khẩu, token hoặc key.' };
      const m = doc(), cu = m[topic];
      m[topic] = { fact, source, date: luc.toISOString().slice(0, 10) };
      writeFileSync(f, JSON.stringify(m, null, 2));
      return { is_error: false, action: cu ? 'updated' : 'created' };
    },
    tim: (q) => Object.entries(doc()).filter(([k, v]) => `${k} ${v.fact}`.toLowerCase().includes(q.toLowerCase())).slice(0, 5).map(([topic, v]) => ({ topic, ...v })),
    quen(topic) { const m = doc(); const co = topic in m; delete m[topic]; writeFileSync(f, JSON.stringify(m, null, 2)); return co; },
  };
}
