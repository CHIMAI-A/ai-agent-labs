// Chạy một tool: kiểm input, giới hạn thời gian, thử lại lỗi tạm thời. Không ném lỗi ra ngoài.
import { inputError, ToolError } from './tools.js';

const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

function coHan(promise, ms) {
  let hen;
  const het = new Promise((_, reject) => {
    hen = setTimeout(() => reject(new ToolError('TOOL_TIMEOUT', `Tool không trả lời trong ${ms} ms.`, 'Không gọi lại. Kết luận theo những gì đã biết.', true)), ms);
  });
  return Promise.race([promise, het]).finally(() => clearTimeout(hen));
}

export async function runTool(tools, name, input, { timeoutMs = 5000, retries = 2, backoffMs = 200, onRetry = () => {} } = {}) {
  const tool = tools.find((t) => t.name === name);
  const sai = tool ? inputError(name, input) : `Không có tool "${name}".`;
  if (sai) return { is_error: true, attempts: 0, error: { code: tool ? 'INVALID_INPUT' : 'UNKNOWN_TOOL', message: sai, next_step: 'Sửa rồi gọi lại.' } };

  for (let lan = 1; ; lan++) {
    try {
      const data = await coHan(Promise.resolve().then(() => tool.run(input)), timeoutMs);
      return { is_error: false, attempts: lan, data };
    } catch (e) {
      const loi = e instanceof ToolError ? e : new ToolError('INTERNAL', 'Tool gặp lỗi bên trong.', 'Không gọi lại.');
      if (loi.retryable && lan <= retries) {
        onRetry({ tool: name, attempt: lan, code: loi.code });
        await ngu(backoffMs * 2 ** (lan - 1));
        continue;
      }
      return { is_error: true, attempts: lan, error: { code: loi.code, message: loi.message, next_step: loi.nextStep } };
    }
  }
}
