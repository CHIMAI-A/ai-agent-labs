function oCsv(giaTri) {
  if (giaTri === null || giaTri === undefined) return '';
  let chu = String(giaTri);
  // Chỉ chặn công thức với chuỗi, số âm kiểu number giữ nguyên.
  if (typeof giaTri === 'string' && /^[=+\-@]/.test(chu)) chu = `'${chu}`;
  return /[",\n\r]/.test(chu) ? `"${chu.replaceAll('"', '""')}"` : chu;
}

export function xuatCsv(cot, dong) {
  const cacDong = [cot, ...dong.map((d) => cot.map((ten) => d[ten]))];
  return cacDong.map((o) => o.map(oCsv).join(',')).join('\r\n');
}
