// Gọi model qua một lớp chung: thử lại lỗi tạm thời, giới hạn thời gian, tính ngân sách token.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export class LoiGoi extends Error {
  constructor(code, { retryable = false } = {}) { super(code); Object.assign(this, { code, retryable }); }
}
export class HetNganSach extends Error { constructor(code) { super(code); this.code = code; } }

// USD cho một triệu token, https://platform.claude.com/docs/en/about-claude/pricing (đọc ngày 31/12/2026).
export const GIA = { 'claude-opus-5-6': { vao: 4, ra: 20 }, 'claude-sonnet-5-6': { vao: 2, ra: 10 } };

const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
export const uocToken = (x) => Math.ceil(JSON.stringify(x).length / 4);

/** Ngân sách dùng chung, tính theo token và theo tiền. Giữ chỗ trước khi gọi, nên nhiều worker chạy song song cũng không vượt quá. */
export function nganSach(tong, { usd = Infinity, model = 'claude-opus-5-6' } = {}) {
  const tien = (vao, ra) => (vao * GIA[model].vao + ra * GIA[model].ra) / 1e6;
  let dung = 0, giu = 0, dungUsd = 0, giuUsd = 0;
  return {
    get daDung() { return dung; }, get daDungUsd() { return Number(dungUsd.toFixed(6)); }, tong,
    giuCho(vao, ra) {
      const n = vao + ra, t = tien(vao, ra);
      if (dung + giu + n > tong) throw new HetNganSach('BUDGET_EXHAUSTED');
      if (dungUsd + giuUsd + t > usd) throw new HetNganSach('COST_EXHAUSTED');
      giu += n; giuUsd += t;
      return (v, r) => { giu -= n; giuUsd -= t; dung += v + r; dungUsd += tien(v, r); };
    },
  };
}

/**
 * Lỗi tạm thời (429, 5xx, timeout) được thử lại, có chờ tăng dần. Lỗi vĩnh viễn thì dừng ngay.
 * Kết quả sai khuôn được gọi lại đúng một lần.
 */
export async function goiModel(llm, { vai, system, user, kiem, maxOut = 1500 }, { ns, ghi, timeoutMs = 60_000, retries = 2, backoffMs = 500 }) {
  let saiKhuon = 0;
  for (let lan = 1; ; lan++) {
    const tra = ns.giuCho(uocToken({ system, user }), maxOut);
    const t0 = Date.now();
    // Không dùng AbortSignal.timeout: đồng hồ của nó không giữ tiến trình sống, chương trình có thể thoát khi đang chờ.
    const ac = new AbortController();
    const hen = setTimeout(() => ac.abort(new Error('TIMEOUT')), timeoutMs);
    const { signal } = ac;
    let data, loi, that; // API thật báo số token đã dùng qua thucDung, còn model giả thì ước lượng
    try {
      data = await llm({ vai, system, user, max_tokens: maxOut }, { signal, thucDung: (vao, ra) => { that = [vao, ra]; } });
      tra(...(that ?? [uocToken({ system, user }), uocToken(data)]));
    } catch (e) {
      tra(...(that ?? [uocToken({ system, user }), 0]));
      loi = signal.aborted ? new LoiGoi('TIMEOUT', { retryable: true }) : e instanceof LoiGoi ? e : new LoiGoi('UNKNOWN');
    } finally { clearTimeout(hen); }
    const sai = loi ? null : kiem(data);
    ghi({ event: 'llm', vai, attempt: lan, ok: !loi && !sai, error: loi?.code ?? sai ?? undefined, ms: Date.now() - t0, tokens_used: ns.daDung, usd_used: ns.daDungUsd });
    if (!loi && !sai) return data;
    if (sai && ++saiKhuon > 1) throw new LoiGoi('INVALID_OUTPUT');
    if (loi && (!loi.retryable || lan > retries)) throw loi;
    if (loi) await ngu(backoffMs * 2 ** (lan - 1) * (0.5 + Math.random() / 2));
  }
}

/** Chạy tối đa `toiDa` việc cùng lúc. */
export async function chayCoGioiHan(viec, toiDa) {
  const kq = new Array(viec.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(toiDa, viec.length) }, async () => {
    while (i < viec.length) { const n = i++; try { kq[n] = { ok: true, data: await viec[n]() }; } catch (e) { kq[n] = { ok: false, code: e.code ?? 'UNKNOWN' }; } }
  }));
  return kq;
}

/** Chờ một phiên Claude khác trả lời qua file. Mỗi vai dùng một thư mục, nên người chấm không thấy việc của người viết. */
export function claudeQuaFile(goc, thuMuc = (vai) => vai) {
  const dem = {};
  return async ({ vai, ...request }, { signal }) => {
    const dir = join(goc, thuMuc(vai));
    if (!(dir in dem)) { mkdirSync(dir, { recursive: true }); dem[dir] = readdirSync(dir).filter((f) => /^request-/.test(f)).length; }
    const so = String(++dem[dir]).padStart(2, '0');
    writeFileSync(join(dir, `.${so}.tmp`), JSON.stringify(request, null, 1));
    renameSync(join(dir, `.${so}.tmp`), join(dir, `request-${so}.json`));
    for (;;) {
      signal.throwIfAborted();
      const f = join(dir, `response-${so}.json`);
      if (existsSync(f)) try { return JSON.parse(readFileSync(f, 'utf8')); } catch { /* đang ghi dở */ }
      await ngu(200);
    }
  };
}
