// Hook Stop: agent chưa được báo "xong" khi test còn lỗi.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { stop_hook_active } = JSON.parse(readFileSync(0, 'utf8'));
// Đã bị chặn một lần rồi thì cho dừng, tránh lặp vô hạn.
if (!stop_hook_active) {
  const r = spawnSync('npm', ['test'], { encoding: 'utf8', cwd: process.env.CLAUDE_PROJECT_DIR });
  if (r.status !== 0) {
    console.log(JSON.stringify({ decision: 'block', reason: `Test chưa đạt nên chưa xong:\n${`${r.stdout}${r.stderr}`.slice(-1500)}` }));
  }
}
