// Release notes, dùng hằng ngày:
//   node cli.js viet v1.4.0 --relay <thư mục> [--treo de_doc]   chạy workflow, dừng ở bước chờ duyệt
//   node cli.js duyet <run_id> <mã băm> --nguoi <tên>           người duyệt, rồi mới phát hành
//   node cli.js phan-hoi v1.4.0 C4 "nội dung"                   ghi góp ý của người dùng
//   node cli.js theo-doi                                        số đo từ log và cảnh báo
//   node cli.js phien-ban [mã]                                  xem, hoặc quay về phiên bản cũ
//   node cli.js chi-phi [YYYY-MM]                              báo cáo tiền theo bước và theo phiên bản
//   node cli.js viet v1.4.0 --api                               gọi API thật, chỉ chạy khi stack.json đã có người duyệt
//   node cli.js tat "lý do" | bat                               tắt khẩn cấp, bật lại
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { claudeQuaFile } from './src/goi.js';
import { chay, markdown, phatHanh } from './src/quy-trinh.js';

const { values: v, positionals: [lenh, ...a] } = parseArgs({ allowPositionals: true, options: { relay: { type: 'string' }, treo: { type: 'string' }, nguoi: { type: 'string' }, log: { type: 'string' }, api: { type: 'boolean' } } });
const u = (p) => new URL(p, import.meta.url);
const doc = (p) => JSON.parse(readFileSync(u(p), 'utf8'));
const pb = doc('phien-ban.json');
const dong = (p) => (existsSync(u(p)) ? readFileSync(u(p), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : []);

if (pb.tat && ['viet', 'duyet'].includes(lenh)) { console.error(`Đang tắt: ${pb.tat}. Không gọi model, không phát hành.`); process.exit(3); }
const luuPb = () => writeFileSync(u('phien-ban.json'), `${JSON.stringify(pb, null, 2)}\n`);

if (lenh === 'viet') {
  const ten = v.log ?? a[0];
  const w04 = v.api ? await import('./src/stack.js') : null;
  const provider = w04?.batTrace(u(`chay/trace/${ten}.jsonl`).pathname);
  let that;
  try {
    that = v.api ? w04.claudeThat({ stack: doc('stack.json'), model: pb.ban[pb.hien_tai].model, so: u('chay/chi-phi.jsonl').pathname, provider, phienBan: pb.hien_tai })
      : claudeQuaFile(v.relay, (vai) => (['dung', 'de_doc', 'rui_ro'].includes(vai) ? 'xem' : 'lam'));
  } catch (e) { console.error(e.message); process.exit(4); }
  const llm = (q, o) => (q.vai === v.treo ? new Promise((_, x) => { o.signal.onabort = () => x(o.signal.reason); }) : that(q, o)); // --treo: giả lập một nhánh không trả lời
  writeFileSync(u(`logs/${ten}.jsonl`), '');
  const viec = () => chay(doc(`data/${a[0]}.json`), { llm, dir: u(`chay/${ten}/`).pathname, ghi: (e) => appendFileSync(u(`logs/${ten}.jsonl`), `${JSON.stringify(e)}\n`), ban: { ma: pb.hien_tai, ...pb.ban[pb.hien_tai] }, han: { timeoutMs: 600_000, nhanhTimeoutMs: v.treo ? 25_000 : 600_000, backoffMs: 200, ...(v.api && { maxOut: 8000, nganSachUsd: 1 }) } }); // thinking luôn bật và tính vào token ra, nên cần trần cao hơn. Ba nhánh giữ chỗ cùng lúc 0,48 USD, trần 0,5 làm nhánh thứ ba bị chặn
  const r = await (provider ? w04.trongSpan(provider, 'release_notes', { version: a[0], prompt_version: pb.hien_tai }, viec) : viec());
  console.log(`${r.status}${r.step ? ` ở ${r.step}` : ''}${r.reasons ? `\n- ${r.reasons.join('\n- ')}` : ''}${r.hash ? `\nrun_id ${r.run_id}, mã băm ${r.hash}\n\n${markdown(r.state.version, r.state.steps.hoa_giai.notes)}` : ''}`);
} else if (lenh === 'duyet') {
  const f = readdirSync(u('chay/')).map((d) => `chay/${d}/${a[0]}.json`).find((p) => existsSync(u(p)));
  mkdirSync(u('chay/phat-hanh/'), { recursive: true });
  try { console.log(phatHanh(doc(f), { hash: a[1], nguoi: v.nguoi }, u('chay/phat-hanh/').pathname)); } catch (e) { console.error(e.message); process.exitCode = 1; }
} else if (lenh === 'phan-hoi') {
  mkdirSync(u('chay/'), { recursive: true });
  appendFileSync(u('chay/phan-hoi.jsonl'), `${JSON.stringify({ luc: new Date().toISOString(), version: a[0], id: a[1], noi_dung: a[2], phien_ban: pb.hien_tai })}\n`);
  console.log('Đã ghi góp ý.');
} else if (lenh === 'theo-doi') {
  const chayDs = readdirSync(u('logs/')).filter((f) => f.endsWith('.jsonl')).map((f) => ({ f, ev: dong(`logs/${f}`) }));
  console.log('| Lần chạy | Kết quả | Token (ước lượng) | Thời gian | Gọi model lỗi |\n|---|---|---|---|---|');
  for (const { f, ev } of chayDs) { const x = ev.at(-1); console.log(`| ${f.replace('.jsonl', '')} | ${x.status}${x.step ? ` (${x.step})` : ''} | ${x.tokens} | ${(x.t_ms / 1000).toFixed(0)}s | ${ev.filter((e) => e.event === 'llm' && !e.ok).length} |`); }
  const hong = chayDs.filter(({ ev }) => ev.at(-1).status === 'failed').length, ph = dong('chay/phan-hoi.jsonl').length;
  console.log(`\nCảnh báo: ${[hong / chayDs.length > 0.2 && `${hong}/${chayDs.length} lần chạy thất bại, quá 20%`, ph >= 3 && `${ph} góp ý chưa xem`].filter(Boolean).join('; ') || 'không có'}. Góp ý đang chờ: ${ph}.`);
} else if (lenh === 'chi-phi') {
  const { baoCao } = await import('./src/stack.js');
  console.log(baoCao(u('chay/chi-phi.jsonl').pathname, a[0] ?? new Date().toISOString().slice(0, 7), doc('stack.json').ngan_sach_thang_usd));
} else if (lenh === 'phien-ban') {
  if (a[0]) { if (!pb.ban[a[0]]) { console.error('Không có phiên bản này.'); process.exit(1); } pb.hien_tai = a[0]; luuPb(); }
  console.log(`Đang dùng ${pb.hien_tai}: ${JSON.stringify(pb.ban[pb.hien_tai])}`);
} else if (lenh === 'tat') { pb.tat = a[0] || 'không ghi lý do'; luuPb(); console.log(`Đã tắt: ${pb.tat}`);
} else if (lenh === 'bat') { delete pb.tat; luuPb(); console.log('Đã bật lại.');
} else { console.error('Lệnh: viet, duyet, phan-hoi, theo-doi, chi-phi, phien-ban, tat, bat'); process.exit(2); }
