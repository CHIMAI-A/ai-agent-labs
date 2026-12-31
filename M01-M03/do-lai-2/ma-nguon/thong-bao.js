const PHUT = 60_000;
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

export const nenGuiLai = (maLoi) => maLoi === undefined || maLoi >= 500;

export async function guiCoThuLai(gui, tin, { cho = ngu } = {}) {
  const TOI_DA = 3;
  for (let lan = 1; ; lan++) {
    try {
      return { ok: true, lan, ketQua: await gui(tin) };
    } catch (e) {
      if (!nenGuiLai(e.status) || lan >= TOI_DA) return { ok: false, lan, loi: e.message };
      await cho(1000 * 2 ** (lan - 1));
    }
  }
}

/** Lúc được gửi, theo giờ máy của người nhận. */
export function lucGui(tin, luc) {
  const gio = luc.getHours();
  if (tin.khan || (gio >= 7 && gio < 22)) return luc;
  const sang = new Date(luc);
  sang.setHours(7, 0, 0, 0);
  return sang;
}

export class HopTin {
  constructor() { this.daGui = new Map(); }

  nenGui(tin, luc) {
    const khoa = tin.nguoiNhan;
    const truoc = this.daGui.get(khoa);
    if (truoc !== undefined && luc - truoc < 10 * PHUT) return false;
    this.daGui.set(khoa, luc);
    return true;
  }

  don(luc) {
    for (const [k, t] of this.daGui) if (luc - t >= 10 * PHUT) this.daGui.delete(k);
  }
}

/** caiDat: { tatKenh: ['email', ...] } */
export function duocNhan(tin, caiDat) {
  if (tin.loai === 'baoMat') return true;
  return !(caiDat?.tatKenh ?? []).includes(tin.kenh);
}
