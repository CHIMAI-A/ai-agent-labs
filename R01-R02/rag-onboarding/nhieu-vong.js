// node nhieu-vong.js "câu hỏi" --relay <thư mục> --ten <tên log> [--han '{"maxSearches":4}']
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { docTaiLieu, taoChiMuc } from './src/chi-muc.js';
import { hoiNhieuVong } from './src/nhieu-vong.js';
const { values: v, positionals: [cau] } = parseArgs({ allowPositionals: true, options: { relay: { type: 'string' }, ten: { type: 'string' }, han: { type: 'string', default: '{}' } } });
mkdirSync(v.relay, { recursive: true });
let n = readdirSync(v.relay).filter((f) => /^request-/.test(f)).length;
const llm = async (q) => {
  const so = String(++n).padStart(2, '0');
  writeFileSync(join(v.relay, `.${so}.tmp`), JSON.stringify(q, null, 1)); renameSync(join(v.relay, `.${so}.tmp`), join(v.relay, `request-${so}.json`));
  const f = join(v.relay, `response-${so}.json`);
  for (let i = 0; i < 4500; i++) { if (existsSync(f)) try { return JSON.parse(readFileSync(f, 'utf8')); } catch { /* đang ghi dở */ } await new Promise((r) => setTimeout(r, 200)); }
  throw new Error('Model không trả lời.');
};
const log = new URL(`logs/${v.ten}.jsonl`, import.meta.url);
writeFileSync(log, '');
const tim = taoChiMuc([...docTaiLieu(), ...docTaiLieu(new URL('tai-lieu-them/', import.meta.url))]);
console.log(JSON.stringify(await hoiNhieuVong(cau, { llm, tim, han: JSON.parse(v.han), ghi: (e) => appendFileSync(log, `${JSON.stringify(e)}\n`) }), null, 1));
