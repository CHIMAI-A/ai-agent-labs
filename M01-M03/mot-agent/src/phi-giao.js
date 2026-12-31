const PHI_GOC = new Map([
  ['noi_thanh', 20000],
  ['ngoai_thanh', 35000],
]);
const GRAM_GOC = 2000;
const GRAM_MOI_NAC = 500;
const PHI_MOI_NAC = 5000;
const NGUONG_UU_DAI = 500000;

export function phiGiao({ gram, vung, tong }) {
  if (!Number.isFinite(gram) || gram <= 0) {
    throw new TypeError('gram phải là số lớn hơn 0');
  }
  if (!PHI_GOC.has(vung)) {
    throw new TypeError(`vung không hợp lệ: ${vung}`);
  }

  const soNac = Math.ceil(Math.max(0, gram - GRAM_GOC) / GRAM_MOI_NAC);
  const phi = PHI_GOC.get(vung) + soNac * PHI_MOI_NAC;

  if (tong >= NGUONG_UU_DAI) {
    return vung === 'noi_thanh' ? 0 : Math.floor(phi / 2);
  }
  return phi;
}
