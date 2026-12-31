// Chạy hai bản code viết độc lập trên cùng input, tìm chỗ trả lời khác nhau.
const [A, C] = await Promise.all(['../demo-don-hang', '../mot-agent'].map(async (d) => ({ ...(await import(`${d}/src/ma-giam-gia.js`)), ...(await import(`${d}/src/phi-giao.js`)), ...(await import(`${d}/src/xuat-csv.js`)) })));
const L = new Date('2026-12-31T00:00:00Z');
const thu = (f) => { try { return JSON.stringify(f()); } catch (e) { return e.name; } };
const khac = new Map(); let n = 0;
const so = (nhom, goi, input) => { n++; const a = thu(() => goi(A)), c = thu(() => goi(C)); if (a !== c && !khac.has(nhom)) khac.set(nhom, { input, nhieu_agent: a, mot_agent: c }); };
const V = [undefined, null, 0, 1, 100, 1000], H = [undefined, null, '', 'x', '2026-12-31', '2026-12-31T00:00:00Z', '2026-12-30T23:59:59Z'];
for (const tong of [0, 1, 99, 100, 999, 1000, 100000]) for (const loai of ['phan_tram', 'so_tien']) for (const giaTri of [0, 1, 12.5, 7, 29, 33.3, 100, 150]) for (const toiThieu of V) for (const toiDa of V) for (const hetHan of H) { const ma = { loai, giaTri, toiThieu, toiDa, hetHan }; so(`mã: ${['toiThieu', 'toiDa', 'hetHan'].filter((k) => ma[k] === null).map((k) => `${k}=null`).join('+') || 'không có null'}`, (m) => m.apDungMa(tong, ma, L), JSON.stringify({ tong, ma })); }
for (const ma of [undefined, {}, 'x']) so('mã: ma sai kiểu', (m) => m.apDungMa(100, ma, L), String(JSON.stringify(ma)));
for (const gram of [0.5, 1, 1999, 2000, 2000.5, 2001, 2500, 9999, Infinity]) for (const vung of ['noi_thanh', 'ngoai_thanh', 'x']) for (const tong of [undefined, null, NaN, 0, 499999, 500000, '500000']) so('phí giao', (m) => m.phiGiao({ gram, vung, tong }), JSON.stringify({ gram, vung, tong }));
for (const a of ['=1', '+a', '-1', '@x', ' =1', '\t=1', 'a,b', 'a"b', 'a\nb', 'a\rb', '', null, undefined, 0, -5, false, NaN, ['=1'], { x: 1 }, 10n]) so('csv', (m) => m.xuatCsv(['a'], [{ a }]), String(a));
console.log(`So ${n} input.`); for (const [k, v] of khac) console.log(k, JSON.stringify(v));
