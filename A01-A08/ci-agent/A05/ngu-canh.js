// Ba việc để giữ ngữ cảnh gọn:
// 1. Kết quả dài thì lưu ra file, chỉ đưa vài dòng cần thiết và đường dẫn. Cần thêm thì đọc đúng đoạn.
// 2. Kết quả tool cũ được thay bằng một dòng chỉ chỗ đọc lại.
// 3. Quyết định quan trọng ghi vào file ghi chú, không chỉ nằm trong hội thoại.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Ước lượng 4 ký tự một token. Số thật cần gọi API đếm token. */
export const uocToken = (x) => Math.ceil((typeof x === 'string' ? x : JSON.stringify(x)).length / 4);

export function khoKetQua(dir) {
  mkdirSync(dir, { recursive: true });
  let n = 0;
  return {
    /** Trả về bản rút gọn: các dòng có chữ error/fail và 5 dòng cuối. */
    luu(ten, text) {
      const ref = `${ten}-${++n}.txt`;
      writeFileSync(join(dir, ref), text);
      const dong = text.split('\n');
      const chon = dong.map((s, i) => [i + 1, s]).filter(([i, s]) => /error|fail/i.test(s) || i > dong.length - 5).slice(-20);
      return { ref, total_lines: dong.length, shown: chon.map(([i, s]) => `${i}: ${s}`) };
    },
    doc: (ref, tu, den) => readFileSync(join(dir, ref), 'utf8').split('\n').slice(tu - 1, den).join('\n'),
  };
}

/** Giữ nguyên `giu` kết quả tool gần nhất. Kết quả cũ hơn thay bằng ghi chú ngắn. Không sửa mảng gốc. */
export function donKetQuaCu(messages, giu = 2) {
  const viTri = messages.flatMap((m, i) => (Array.isArray(m.content) && m.content.some((b) => b.type === 'tool_result') ? [i] : []));
  const cu = new Set(viTri.slice(0, Math.max(0, viTri.length - giu)));
  return messages.map((m, i) => (cu.has(i)
    ? { ...m, content: m.content.map((b) => (b.type === 'tool_result' && !b.content.startsWith('[đã dọn') ? { ...b, content: `[đã dọn, đọc lại ở ${JSON.parse(b.content).ref ?? 'tool'}]` } : b)) }
    : m));
}

export function ghiChu(file) {
  const doc = () => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; } };
  return { doc, ghi: (k, v) => writeFileSync(file, `${JSON.stringify({ ...doc(), [k]: v }, null, 2)}\n`) };
}
