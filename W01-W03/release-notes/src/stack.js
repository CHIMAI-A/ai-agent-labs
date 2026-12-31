// W04: gọi API thật trên bộ công cụ đã được duyệt. Khoá do SDK tự lấy từ môi trường, code này không đọc và không ghi khoá.
import Anthropic from '@anthropic-ai/sdk';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { context, propagation, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import { LoiGoi } from './goi.js';

// USD cho một triệu token, https://platform.claude.com/docs/en/about-claude/pricing (đọc ngày 31/12/2026).
// usage.input_tokens của API không gồm phần đọc và ghi cache, nên bốn loại được tính riêng.
export const GIA = { 'claude-opus-5-6': { vao: 4, ghiCache: 5, docCache: 0.2, ra: 20 } };
export function tien(model, u) {
  const g = GIA[model];
  return (u.input_tokens * g.vao + (u.cache_creation_input_tokens ?? 0) * g.ghiCache + (u.cache_read_input_tokens ?? 0) * g.docCache + u.output_tokens * g.ra) / 1e6;
}

/** Che khoá và token trước khi ghi ra bất cứ đâu. */
export const che = (chu) => String(chu).replace(/sk-ant-[\w-]+|gh[pousr]_\w{20,}|Bearer\s+\S+/g, '[đã che]');

export class ChuaDuocPhep extends Error {}
export function kiemStack(stack, model) {
  if (!stack.nguoi_duyet) throw new ChuaDuocPhep(`${stack.ten} chưa có người duyệt, xem stack.json.`);
  if (!stack.model.includes(model)) throw new ChuaDuocPhep(`${model} không nằm trong danh sách đã duyệt.`);
  if (!GIA[model]) throw new ChuaDuocPhep(`Chưa có giá của ${model} nên không tính được chi phí.`);
}

const dong = (f) => (existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((x) => JSON.parse(x)) : []);
const ghiDong = (f, x) => { mkdirSync(dirname(f), { recursive: true }); appendFileSync(f, `${JSON.stringify(x)}\n`); };
export const chiThang = (so, thang) => dong(so).filter((x) => x.luc.startsWith(thang)).reduce((s, x) => s + x.usd, 0);

/** Ghi span ra file JSONL. SDK chỉ xuất siêu dữ liệu: thời gian, trạng thái, số token, không có nội dung prompt. */
export function batTrace(file) {
  const provider = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: {
    export(spans, xong) {
      for (const s of spans) ghiDong(file, { trace_id: s.spanContext().traceId, span_id: s.spanContext().spanId, parent: s.parentSpanContext?.spanId, name: s.name, ms: Math.round(s.duration[0] * 1000 + s.duration[1] / 1e6), status: s.status.code, attributes: JSON.parse(che(JSON.stringify(s.attributes))) });
      xong({ code: 0 });
    },
    shutdown: async () => {}, forceFlush: async () => {},
  } })] });
  context.setGlobalContextManager(new AsyncLocalStorageContextManager());
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  return provider;
}
export const trongSpan = (provider, ten, attributes, viec) => provider.getTracer('release-notes').startActiveSpan(ten, { attributes }, async (span) => {
  try { return await viec(span); } catch (e) { span.setStatus({ code: 2, message: che(e.code ?? e.name) }); throw e; } finally { span.end(); }
});

const ds = (items) => ({ type: 'array', items });
const ob = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const chu = { type: 'string' };
const nhanh = ob({ score: { type: 'integer', enum: [0, 1, 2] }, suggestions: ds(ob({ id: chu, new_text: chu, reason: chu })) });
export const KHUON = {
  phan_loai: ob({ items: ds(ob({ id: chu, type: { type: 'string', enum: ['feature', 'fix', 'performance', 'internal', 'unclear'] }, why: chu })) }),
  viet: ob({ notes: ds(ob({ id: chu, section: { type: 'string', enum: ['breaking', 'feature', 'fix', 'performance'] }, text: chu })) }),
  dung: nhanh, de_doc: nhanh, rui_ro: nhanh,
  hoa_giai: ob({ decisions: ds(ob({ id: chu, final_text: chu, took_from: ds(chu), reason: chu })) }),
};

/**
 * Trả về hàm llm dùng chung khuôn với model giả, nên workflow không phải đổi gì.
 * so: file ghi chi phí từng lần gọi. phienBan: để biết tiền đi vào phiên bản prompt nào.
 */
export function claudeThat({ stack, model, so, provider, phienBan, client }) {
  kiemStack(stack, model);
  // Lớp goiModel đã lo thử lại, nên tắt phần thử lại của SDK để không nhân số lần gọi.
  const cl = client ?? new Anthropic({ baseURL: stack.may_chu, maxRetries: 0, openTelemetry: provider ? { tracerProvider: provider } : false });
  return async ({ vai, system, user, max_tokens }, { signal, thucDung }) => {
    const luc = new Date().toISOString();
    if (chiThang(so, luc.slice(0, 7)) >= stack.ngan_sach_thang_usd) throw new LoiGoi('MONTHLY_BUDGET_EXHAUSTED');
    let r;
    try {
      r = await cl.messages.create({
        model, max_tokens,
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: user }],
        output_config: { effort: stack.effort, format: { type: 'json_schema', schema: KHUON[vai] } },
      }, { signal });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e instanceof Anthropic.APIConnectionError) throw new LoiGoi(e.status ? `HTTP_${e.status}` : 'NETWORK', { retryable: true });
      if (e instanceof Anthropic.APIError) throw new LoiGoi(e.status ? `HTTP_${e.status}` : 'API_ERROR');
      throw e;
    }
    // Đã gọi là đã tốn tiền, nên ghi sổ trước khi xét kết quả.
    const u = r.usage;
    thucDung?.(u.input_tokens + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), u.output_tokens);
    ghiDong(so, { luc, vai, model, phien_ban: phienBan, vao: u.input_tokens, ghi_cache: u.cache_creation_input_tokens ?? 0, doc_cache: u.cache_read_input_tokens ?? 0, ra: u.output_tokens, usd: Number(tien(model, u).toFixed(6)), stop_reason: r.stop_reason });
    if (r.stop_reason !== 'end_turn') throw new LoiGoi(`STOP_${r.stop_reason}`, { retryable: r.stop_reason === 'schema_enforcement_failed' });
    return JSON.parse(r.content.find((b) => b.type === 'text').text);
  };
}

/** Báo cáo chi phí của một tháng, theo bước và theo phiên bản. */
export function baoCao(so, thang, nganSach) {
  const ds = dong(so).filter((x) => x.luc.startsWith(thang));
  const tong = ds.reduce((s, x) => s + x.usd, 0);
  const gop = (k) => Object.entries(Object.groupBy(ds, (x) => x[k])).map(([ten, n]) => ({ ten, goi: n.length, vao: n.reduce((s, x) => s + x.vao, 0), cache: n.reduce((s, x) => s + x.doc_cache, 0), ra: n.reduce((s, x) => s + x.ra, 0), usd: n.reduce((s, x) => s + x.usd, 0) })).sort((a, b) => b.usd - a.usd);
  const bang = (dau, n) => `| ${dau} | Số lần gọi | Token vào | Đọc cache | Token ra | USD | Tỷ lệ |\n|---|---|---|---|---|---|---|\n${n.map((x) => `| ${x.ten} | ${x.goi} | ${x.vao} | ${x.cache} | ${x.ra} | ${x.usd.toFixed(4)} | ${tong ? Math.round((x.usd / tong) * 100) : 0}% |`).join('\n')}`;
  const ty = tong / nganSach;
  return `Tháng ${thang}: ${tong.toFixed(4)} USD trên ${nganSach} USD (${(ty * 100).toFixed(1)}%), ${ds.length} lần gọi.\n${ty >= 1 ? 'DỪNG: hết ngân sách tháng, mọi lần gọi mới bị chặn.' : ty >= 0.8 ? 'CẢNH BÁO: đã dùng từ 80% ngân sách tháng.' : 'Cảnh báo: không có.'}\n\n${bang('Bước', gop('vai'))}\n\n${bang('Phiên bản', gop('phien_ban'))}`;
}
