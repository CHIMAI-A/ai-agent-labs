// Cắt tài liệu theo mục, đánh chỉ mục BM25, tìm các đoạn liên quan. Mỗi đoạn luôn giữ nguồn gốc.
import { readdirSync, readFileSync } from 'node:fs';

/** Mỗi mục "##" là một đoạn. Id gồm tên file và số thứ tự, nên luôn lần ngược được. */
export function catDoan(file, text) {
  const [, dau, than] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = Object.fromEntries(dau.split('\n').map((l) => l.split(/:\s*(.*)/s).slice(0, 2)));
  return than.split(/^## /m).slice(1).map((s, i) => {
    const [muc, ...dong] = s.split('\n');
    return { id: `${file.replace(/\.md$/, '')}#${i + 1}`, file, title: meta.title, section: muc.trim(), date: meta.date, text: dong.join('\n').trim() };
  });
}

export function docTaiLieu(dir = new URL('../tai-lieu/', import.meta.url)) {
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort().flatMap((f) => catDoan(f, readFileSync(new URL(f, dir), 'utf8')));
}

const TU_DUNG = new Set('là và của thì có cho được các một những khi nào gì ở với trong ra vào này đó không mình tôi bạn phải cần bao nhiêu mấy như thế làm sao để hay hoặc bị từ'.split(' '));
export const tachTu = (s) => s.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu)?.filter((t) => !TU_DUNG.has(t)) ?? [];

export function taoChiMuc(doan) {
  const tl = doan.map((d) => { const m = new Map(); const w = tachTu(`${d.title} ${d.section} ${d.section} ${d.text}`); for (const t of w) m.set(t, (m.get(t) ?? 0) + 1); return { d, m, n: w.length }; });
  const tb = tl.reduce((s, x) => s + x.n, 0) / tl.length;
  const df = new Map();
  for (const { m } of tl) for (const t of m.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const K1 = 1.2, B = 0.75;
  return function tim(cauHoi, k = 3) {
    const q = [...new Set(tachTu(cauHoi))];
    return tl
      .map(({ d, m, n }) => ({ ...d, score: q.reduce((s, t) => { const f = m.get(t); if (!f) return s; const idf = Math.log(1 + (tl.length - df.get(t) + 0.5) / (df.get(t) + 0.5)); return s + (idf * f * (K1 + 1)) / (f + K1 * (1 - B + (B * n) / tb)); }, 0) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  };
}
