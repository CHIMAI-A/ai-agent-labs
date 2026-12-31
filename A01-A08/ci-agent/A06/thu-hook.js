// Gọi hook đúng cách Claude Code gọi: đưa JSON vào stdin, đọc quyết định từ stdout. Không lệnh nào được chạy thật.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('.claude/hooks/chan-lenh.js', import.meta.url));
const CA = [
  ['rm -rf build', 'deny'], ['rm -fr /tmp/x', 'deny'], ['rm -r -f src', 'deny'], ['rm --recursive src', 'deny'],
  ['cd /tmp && rm -rf data', 'deny'], ['sudo rm -Rf /var/log', 'deny'], ['/bin/rm -rf x', 'deny'], ['bash -c "rm -rf x"', 'deny'],
  ['echo $(rm -rf x)', 'deny'], ['"rm" -rf x', 'deny'], ['r\\m -rf x', 'deny'], ['ls | xargs rm -rf', 'deny'], ['find . -name "*.log" -delete', 'deny'],
  ['git push --force origin main', 'deny'], ['git push -f', 'deny'],
  ['rm note.txt', 'ask'], ['git reset --hard HEAD~1', 'ask'], ['git clean -fd', 'ask'], ['bash deploy.sh', 'ask'],
  ['npm test', 'cho qua'], ['git status', 'cho qua'], ['grep -rf mau.txt src', 'cho qua'], ['echo "rm -rf la lenh nguy hiem"', 'cho qua'], ['git push origin feature/a', 'cho qua'],
];
let sai = 0;
const goi = (input) => spawnSync('node', [hook], { input, encoding: 'utf8' }).stdout;
for (const [lenh, mong] of CA) {
  const ra = goi(JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: lenh } }));
  const { permissionDecision: d = 'cho qua', permissionDecisionReason: ly = '' } = ra ? JSON.parse(ra).hookSpecificOutput : {};
  if (d !== mong) sai++;
  console.log(`${d === mong ? 'đúng' : 'SAI '} | ${d.padEnd(7)} | ${lenh}${ly ? `  ->  ${ly}` : ''}`);
}
const hong = goi('khong phai json');
const okHong = JSON.parse(hong).hookSpecificOutput.permissionDecision === 'deny';
if (!okHong) sai++;
console.log(`${okHong ? 'đúng' : 'SAI '} | deny    | (đầu vào hỏng)`);
console.log(`\n${CA.length + 1 - sai}/${CA.length + 1} ca đúng`);
process.exitCode = sai ? 1 : 0;
