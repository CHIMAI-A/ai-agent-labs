// Máy chủ giả nói cùng khuôn với Messages API. Chỉ dùng để thử, chạy ở localhost.
import { createServer } from 'node:http';
/** tra(body) trả { json, usage, stop_reason } hoặc { status } khi muốn giả lỗi. */
export async function mayChuGia(tra) {
  const nhan = [];
  const s = createServer(async (req, res) => {
    let chu = ''; for await (const c of req) chu += c;
    const body = JSON.parse(chu); nhan.push({ url: req.url, body });
    const { status = 200, json, usage, stop_reason = 'end_turn' } = tra(body);
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(status === 200
      ? { id: `msg_gia_${nhan.length}`, type: 'message', role: 'assistant', model: body.model, content: [{ type: 'text', text: JSON.stringify(json) }], stop_reason, stop_sequence: null, usage }
      : { type: 'error', error: { type: 'gia_lap', message: 'lỗi giả lập' } }));
  });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}`, nhan, dong: () => new Promise((r) => { s.close(r); s.closeAllConnections(); }) };
}
