// Hook PreToolUse: chạy trước mọi lệnh Bash, bất kể model quyết định gì.
// Hook thoát với mã khác 0 và 2 thì Claude Code vẫn cho lệnh chạy. Vì vậy mọi lỗi ở đây đều đổi thành chặn.
import { readFileSync } from 'node:fs';

let kq;
try {
  const { xetLenh } = await import('./luat.js');
  kq = xetLenh(JSON.parse(readFileSync(0, 'utf8')).tool_input?.command);
} catch {
  kq = { decision: 'deny', reason: 'Hook gặp lỗi nên chặn cho an toàn.' };
}
if (kq.decision) {
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: kq.decision, permissionDecisionReason: kq.reason } }));
}
