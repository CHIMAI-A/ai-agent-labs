// node M01/chay.js song-song [--hong rui_ro] | chay-lai | tuan-tu | bang
import { existsSync, rmSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { docFile, ghiFile, goc, moiTruong, moVet, quaFile } from '../src/chung.js';
import { chayTho, gayLoi, hop } from '../src/tho.js';
const VAI = ['nghiep_vu', 'user_story', 'test_case', 'rui_ro'];
const { positionals: [kieu], values: v } = parseArgs({ allowPositionals: true, options: { hong: { type: 'string' } } });
const TT = 'M01/trang-thai.json';
const doc = (f) => JSON.parse(docFile(f));
if (kieu === 'bang') {
  const s = doc('M01/do/song-song.json'), t = doc('M01/do/tuan-tu.json'), g = (ms) => (ms / 1000).toFixed(1).replace('.', ',');
  const c = `| Agent | Song song, giây | Tuần tự, giây |\n|---|---|---|\n${VAI.map((a) => `| ${a} | ${s.agent[a]?.ms ? g(s.agent[a].ms) : '-'} | ${g(t.agent[a].ms)} |`).join('\n')}\n| **Cả lượt** | **${g(s.ca_luot_ms)}** | **${g(t.ca_luot_ms)}** |\n\nNhanh hơn ${(t.ca_luot_ms / s.ca_luot_ms).toFixed(2).replace('.', ',')} lần. Token ước lượng: song song ${s.token}, tuần tự ${t.token}.\n`;
  ghiFile('M01/so-sanh.md', c); console.log(c); process.exit();
}
const tl = docFile('M01/yeu-cau.md'); const song = kieu !== 'tuan-tu';
const vet = moVet(`M01/logs/${v.hong ? 'mot-agent-hong' : kieu}.jsonl`, { ten: 'M01', dauVao: kieu });
const llm = quaFile(hop); const mt = moiTruong(v.hong ? gayLoi(llm, v.hong) : llm, vet);
const tt = kieu === 'chay-lai' ? doc(TT) : Object.fromEntries(VAI.map((a) => [a, { trang_thai: 'Pending', lan_chay: 0 }]));
const chon = VAI.filter((a) => kieu !== 'chay-lai' || tt[a].trang_thai === 'Failed');
const thuMuc = kieu === 'tuan-tu' ? 'M01/do/ket-qua-tuan-tu' : 'M01/ket-qua';
if (kieu === 'song-song' && existsSync(goc(thuMuc))) rmSync(goc(thuMuc), { recursive: true });
const doi = (a, trang_thai, them = {}) => { vet.ghi({ event: 'trang_thai', agent: a, tu: tt[a].trang_thai, den: trang_thai, ...them }); Object.assign(tt[a], { trang_thai }, them); if (song) ghiFile(TT, tt); };
const mot = async (a) => {
  doi(a, 'Running', { lan_chay: tt[a].lan_chay + 1, loi: undefined }); const t0 = Date.now();
  // Mỗi agent chỉ nhận tài liệu và prompt của mình, và chỉ ghi vào file của mình.
  try { ghiFile(`${thuMuc}/${a}.json`, await chayTho(a, tl, mt)); doi(a, 'Completed', { ms: Date.now() - t0 }); } catch (e) { doi(a, 'Failed', { ms: Date.now() - t0, loi: e.code }); }
};
const t0 = Date.now();
if (song) await Promise.all(chon.map(mot)); else for (const a of chon) await mot(a);
const ca = Date.now() - t0; vet.ghi({ event: 'ket_thuc', ca_luot_ms: ca, token: mt.ns.daDung, trang_thai: Object.fromEntries(VAI.map((a) => [a, tt[a].trang_thai])) });
if (!v.hong && kieu !== 'chay-lai') ghiFile(`M01/do/${kieu}.json`, { ca_luot_ms: ca, token: mt.ns.daDung, agent: tt });
console.log(`${kieu}: ${VAI.map((a) => `${a} ${tt[a].trang_thai}`).join(', ')} (${ca} ms)`);
