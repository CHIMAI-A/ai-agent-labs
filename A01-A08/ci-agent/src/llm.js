// Hai cách gọi model. Cả hai nhận cùng một yêu cầu và trả về cùng dạng tin nhắn của Messages API.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const MODEL = 'claude-opus-5-6';

/** Lỗi khi gọi model. retryable là false thì gọi lại cũng vô ích. */
export class LlmError extends Error {
  constructor(code, message, { retryable = false, waitMs } = {}) {
    super(message);
    Object.assign(this, { code, retryable, waitMs });
  }
}

/** Gọi Claude API. Key chỉ đọc từ biến môi trường, không ghi ra log. */
export function claudeApi({ apiKey = process.env.ANTHROPIC_API_KEY, fetch = globalThis.fetch } = {}) {
  if (!apiKey) throw new LlmError('NO_API_KEY', 'Chưa có biến môi trường ANTHROPIC_API_KEY.');
  return async function claude(request, { signal }) {
    let res;
    try {
      res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': apiKey, 'anthropic-version': '2026-10-21', 'content-type': 'application/json' },
        body: JSON.stringify(request),
        signal,
      });
    } catch (e) {
      if (signal?.aborted) throw e;
      throw new LlmError('CONNECTION', 'Không kết nối được tới Claude API.', { retryable: true });
    }
    const body = await res.json().catch(() => null);
    if (res.ok && Array.isArray(body?.content)) return body;
    if (res.ok) throw new LlmError('BAD_RESPONSE', 'Claude API trả về nội dung không đọc được.', { retryable: true });

    const nenThu = res.headers.get('x-should-retry');
    const hetTien = body?.error?.details?.error_code === 'enforced_spend_limit_reached';
    const retryable = !hetTien && (nenThu ? nenThu === 'true' : [408, 409, 429].includes(res.status) || res.status >= 500);
    const cho = Number(res.headers.get('retry-after'));
    throw new LlmError(`HTTP_${res.status}`, body?.error?.type ?? 'unknown_error', { retryable, waitMs: cho > 0 ? cho * 1000 : undefined });
  };
}

/**
 * Dùng khi chưa có API key: ghi yêu cầu ra file, chờ một phiên Claude khác đọc và viết quyết định vào file trả lời.
 * Model vẫn tự quyết định từng bước. Số token không đo được nên chỉ ước lượng (khoảng 4 ký tự một token).
 */
export function claudeQuaFile(dir) {
  mkdirSync(dir, { recursive: true });
  let n = readdirSync(dir).filter((f) => /^request-\d+\.json$/.test(f)).length; // nhiều lần chạy dùng chung một thư mục
  return async function quaFile(request, { signal }) {
    const so = String(++n).padStart(2, '0');
    const tam = join(dir, `.request-${so}.tmp`);
    writeFileSync(tam, JSON.stringify(request, null, 1));
    renameSync(tam, join(dir, `request-${so}.json`));
    const tra = join(dir, `response-${so}.json`);
    for (;;) {
      signal?.throwIfAborted();
      if (existsSync(tra)) {
        try {
          const { content, stop_reason } = JSON.parse(readFileSync(tra, 'utf8'));
          const dem = (x) => Math.ceil(JSON.stringify(x).length / 4);
          return { role: 'assistant', content, stop_reason, usage: { input_tokens: dem(request), output_tokens: dem(content), estimated: true } };
        } catch { /* file đang được ghi dở, đọc lại sau */ }
      }
      await new Promise((r) => setTimeout(r, 200));
    }
  };
}
