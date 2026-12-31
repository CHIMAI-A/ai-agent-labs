// Cùng việc với W01 (viết, kiểm, người duyệt, phát hành), làm bằng LangGraph để so với bản tự viết.
//   node luong.js bat-dau <mã>                chạy tới bước chờ duyệt rồi thoát
//   node luong.js duyet <mã> <có|không> [--chet]   tiến trình khác chạy tiếp; --chet: tắt ngay sau khi phát hành, trước khi kịp lưu
//   node luong.js xem <mã>                    các checkpoint đã lưu
// Bước viết trả nội dung cố định, không gọi model: bài này chỉ thử phần khung.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { Annotation, Command, END, interrupt, START, StateGraph } from '@langchain/langgraph';
import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';

const [lenh, ma, tra] = process.argv.slice(2);
const chet = process.argv.includes('--chet');
const dir = new URL('du-lieu/', import.meta.url).pathname;
mkdirSync(dir, { recursive: true });
const SO = `${dir}phat-hanh.txt`;
const dong = () => (existsSync(SO) ? readFileSync(SO, 'utf8').split('\n').filter(Boolean) : []);
const noi = (s) => console.log(`  [${s}]`);

const State = Annotation.Root({ ban: Annotation(), loi: Annotation(), duyet: Annotation(), ketQua: Annotation() });
const phatHanh = (coKhoa) => (s, config) => {
  const khoa = `${config.configurable.thread_id}:phat_hanh`;
  if (coKhoa && dong().some((d) => d.startsWith(`${khoa} `))) { noi('phát hành: khoá đã có, không ghi lần hai'); return { ketQua: 'đã có từ trước' }; }
  appendFileSync(SO, `${khoa} ${s.ban}\n`); noi('phát hành: đã ghi');
  if (chet) { noi('tắt đột ngột'); process.exit(137); }
  return { ketQua: 'đã phát hành' };
};
const app = new StateGraph(State)
  .addNode('viet', () => { noi('viết'); return { ban: 'Khách nhập được mã giảm giá.' }; })
  .addNode('kiem', (s) => { noi('kiểm'); return { loi: /https?:|password/.test(s.ban) ? ['có thông tin cấm'] : [] }; })
  .addNode('cho_duyet', (s) => { noi('chờ duyệt'); return { duyet: interrupt({ can_duyet: s.ban }) }; })
  .addNode('phat_hanh', phatHanh(!process.argv.includes('--khong-khoa')))
  .addEdge(START, 'viet').addEdge('viet', 'kiem')
  .addConditionalEdges('kiem', (s) => (s.loi.length ? END : 'cho_duyet'), ['cho_duyet', END])
  .addConditionalEdges('cho_duyet', (s) => (s.duyet === 'có' ? 'phat_hanh' : END), ['phat_hanh', END])
  .addEdge('phat_hanh', END)
  .compile({ checkpointer: SqliteSaver.fromConnString(`${dir}trang-thai.db`) });

const config = { configurable: { thread_id: ma }, durability: 'sync' };
if (lenh === 'bat-dau') await app.invoke({}, config);
else if (lenh === 'duyet') await app.invoke(new Command({ resume: tra }), config);
else if (lenh === 'tiep') await app.invoke(null, config);
else if (lenh !== 'xem') { console.error('Lệnh: bat-dau, duyet, tiep, xem'); process.exit(2); }
const st = await app.getState(config);
console.log(`  bước tiếp theo: ${st.next.join(', ') || 'hết'} | ${st.tasks.flatMap((t) => t.interrupts).length ? `đang chờ: ${JSON.stringify(st.tasks[0].interrupts[0].value)}` : `kết quả: ${st.values.ketQua ?? '-'}`} | số dòng phát hành của ${ma}: ${dong().filter((d) => d.startsWith(`${ma}:`)).length}`);
if (lenh === 'xem') for await (const h of app.getStateHistory(config)) console.log(`  checkpoint ${h.metadata?.step}: tiếp theo ${h.next.join(', ') || 'hết'}`);
