export function tachDong(chu) {
  const dong = [];
  let o = '', hang = [], trongNhay = false;
  const xongO = () => { hang.push(o); o = ''; };
  const xongHang = () => { xongO(); if (hang.length > 1 || hang[0] !== '') dong.push(hang); hang = []; };
  for (let i = 0; i < chu.length; i++) {
    const c = chu[i];
    if (trongNhay) {
      if (c === '"' && chu[i + 1] === '"') { o += '"'; i++; }
      else if (c === '"') trongNhay = false;
      else o += c;
    } else if (c === '"') trongNhay = true;
    else if (c === ',') xongO();
    else if (c === '\n') xongHang();
    else o += c;
  }
  if (o !== '' || hang.length) xongHang();
  return dong;
}

export function docSo(chu) {
  const s = chu.trim().replace('.', '').replace(',', '.');
  if (s === '' || Number.isNaN(Number(s))) throw new Error(`Không phải số: ${chu}`);
  return Number(s);
}

/** cot: { tenCot: hàm đổi }. Trả { hang, loi }. */
export function nhap(chu, cot) {
  const [tieuDe, ...du] = tachDong(chu);
  const hang = [], loi = [];
  du.forEach((d, i) => {
    const muc = {};
    for (const [ten, doi] of Object.entries(cot)) {
      try { muc[ten] = doi(d[tieuDe.indexOf(ten)] ?? ''); } catch (e) { loi.push({ dong: i + 1, cot: ten, ly: e.message }); }
    }
    if (Object.keys(muc).length === Object.keys(cot).length) hang.push(muc);
  });
  return { hang, loi };
}

function o(v) {
  let s = v === null || v === undefined ? '' : String(v);
  if (typeof v === 'string' && /^[=+@]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export const xuat = (tieuDe, hang) => [tieuDe, ...hang.map((h) => tieuDe.map((t) => h[t]))].map((d) => d.map(o).join(',')).join('\r\n');
