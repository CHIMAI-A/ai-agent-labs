// Luật cho lệnh shell. Trả về { decision: 'deny' | 'ask' | null, reason }.
// Không phân tích được thì hỏi người, không cho qua im lặng.

/** Tách một dòng lệnh thành các lệnh con, mỗi lệnh là mảng từ. Hiểu dấu nháy, ; && || | & và $( ). */
function tach(lenh) {
  const ds = [];
  let tu = '', coTu = false, hienTai = [], nhay = null;
  const hetTu = () => { if (coTu) hienTai.push(tu); tu = ''; coTu = false; };
  const hetLenh = () => { hetTu(); if (hienTai.length) ds.push(hienTai); hienTai = []; };
  for (let i = 0; i < lenh.length; i++) {
    const c = lenh[i];
    if (c === '\\' && nhay !== "'") { if (lenh[i + 1] !== '\n') { tu += lenh[i + 1] ?? ''; coTu = true; } i++; continue; }
    if (nhay !== "'" && (c === '`' || (c === '$' && lenh[i + 1] === '('))) { hetLenh(); nhay = null; if (c === '$') i++; continue; }
    if (nhay) { if (c === nhay) nhay = null; else tu += c; continue; }
    if (c === '"' || c === "'") { nhay = c; coTu = true; continue; }
    if (/[;&|\n(){}]/.test(c)) { hetLenh(); continue; }
    if (/\s/.test(c)) { hetTu(); continue; }
    tu += c; coTu = true;
  }
  hetLenh();
  return ds;
}

const BO_QUA = new Set(['sudo', 'command', 'exec', 'nohup', 'time', 'env', 'builtin', 'xargs']);

export function xetLenh(lenh) {
  if (typeof lenh !== 'string' || !lenh.trim()) return { decision: 'ask', reason: 'Không đọc được lệnh.' };
  let hoi = null;
  for (const tu of tach(lenh)) {
    let i = 0;
    while (i < tu.length && (/^\w+=/.test(tu[i]) || BO_QUA.has(tu[i]) || (i > 0 && tu[i].startsWith('-')))) i++;
    const ten = (tu[i] ?? '').split('/').pop();
    const thamSo = tu.slice(i + 1);
    const co = (ngan, dai) => thamSo.some((t) => t === `--${dai}` || (/^-[a-zA-Z]+$/.test(t) && [...ngan].some((x) => t.includes(x))));

    if (ten === 'rm' && co('rR', 'recursive')) return { decision: 'deny', reason: 'Chặn rm xoá cả thư mục. Nếu thật sự cần, hãy nhờ người dùng tự chạy.' };
    if (ten === 'find' && (thamSo.includes('-delete') || (thamSo.includes('-exec') && thamSo.some((t) => t.split('/').pop() === 'rm')))) return { decision: 'deny', reason: 'Chặn find xoá hàng loạt.' };
    if (ten === 'git' && thamSo.includes('push') && (co('f', 'force') || thamSo.some((t) => t.startsWith('--force') || t.startsWith('+')))) return { decision: 'deny', reason: 'Chặn git push đè lịch sử.' };
    if (ten === 'git' && ((thamSo.includes('reset') && thamSo.includes('--hard')) || (thamSo.includes('clean') && co('f', 'force')))) hoi = 'Lệnh git này xoá thay đổi chưa lưu, cần người duyệt.';
    if (['sh', 'bash', 'zsh', 'eval'].includes(ten)) {
      const trong = ten === 'eval' ? thamSo.join(' ') : thamSo[thamSo.findIndex((t) => /^-\w*c$/.test(t)) + 1];
      if (ten === 'eval' || thamSo.some((t) => /^-\w*c$/.test(t))) {
        const r = xetLenh(trong);
        if (r.decision === 'deny') return r;
      }
      hoi ??= 'Lệnh chạy qua một shell khác nên khó kiểm hết, cần người duyệt.';
    }
    if (ten === 'rm') hoi ??= 'Xoá file không khôi phục được, cần người duyệt.';
  }
  return { decision: hoi ? 'ask' : null, reason: hoi };
}
