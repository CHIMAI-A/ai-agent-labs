// Đăng nhận xét, có mã chống lặp. Dịch vụ giả lập có thể ghi xong rồi mới báo timeout, giống lỗi mạng thật.
import { createHash } from 'node:crypto';
export function dichVuComment({ timeoutSauKhiGhi = 0 } = {}) {
  const kho = new Map(); let con = timeoutSauKhiGhi;
  return { kho, async post({ pr, body, key }) { const cu = kho.get(key); if (!cu) kho.set(key, { pr, body }); if (con-- > 0) throw Object.assign(new Error('TIMEOUT'), { code: 'TIMEOUT', retryable: true }); return { created: !cu }; } };
}
export async function dang(dv, { run_id, pr, body }, { ghi, retries = 2, backoffMs = 100 }) {
  const key = createHash('sha256').update(`${run_id}:comment:${pr}`).digest('hex').slice(0, 16);
  for (let lan = 1; ; lan++) {
    try { const r = await dv.post({ pr, body, key }); ghi({ event: 'post_comment', attempt: lan, key, ...r }); return r; } catch (e) {
      ghi({ event: 'post_comment', attempt: lan, key, error: e.code });
      if (!e.retryable || lan > retries) throw e;
      await new Promise((r) => setTimeout(r, backoffMs * 2 ** (lan - 1)));
    }
  }
}
