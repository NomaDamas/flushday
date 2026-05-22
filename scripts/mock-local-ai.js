const http = require('node:http');
const PORT = Number(process.env.PORT || 4188);
const replies = [
  { comment:'그 상황은 진짜 짜증날 만했어. 네가 화나는 게 너무 자연스러워.', reaction:'답답함' },
  { comment:'그건 상대가 너무 무책임했다. 너 혼자 감당할 일이 아니었어.', reaction:'무책임' },
  { comment:'와 그 타이밍은 정말 사람 힘 빠지게 만든다. 같이 화내줄게.', reaction:'황당함' },
  { comment:'그 상황 자체가 너무 피곤하다. 네가 예민한 게 아니야.', reaction:'피곤함' },
];
let i = 0;
http.createServer(async (req, res) => {
  for await (const _ of req) {}
  const out = replies[i++ % replies.length];
  res.writeHead(200, { 'content-type':'application/json' });
  res.end(JSON.stringify({ choices:[{ message:{ content: JSON.stringify(out) } }] }));
}).listen(PORT, '127.0.0.1', () => console.log(`mock local AI listening on http://127.0.0.1:${PORT}/v1/chat/completions`));
