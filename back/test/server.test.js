import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { after, before, mock, test } from 'node:test';
import { io as connect } from 'socket.io-client';
import { attachChat, rejectReason } from '../src/chat.js';
import { createApp } from '../src/index.js';
import { findSchool, searchSchools } from '../src/schools.js';
import { fetchTimetable, getWeekRange, parseClassNumber, rowsToTimetable } from '../src/timetable.js';

const server = createServer(createApp());
const sockets = [];
let base;

before(async () => {
  attachChat(server);
  server.listen(0);
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  sockets.forEach((socket) => socket.close());
  server.closeAllConnections();
  server.close();
});

async function join(deviceId) {
  const socket = connect(base, { auth: { deviceId }, transports: ['websocket'], reconnection: false });
  sockets.push(socket);
  await once(socket, 'connect');
  return socket;
}
const send = (socket, text) => socket.timeout(2000).emitWithAck('send', text);

test('학교 검색', async () => {
  assert.equal(searchSchools('').length, 0);
  assert.equal(searchSchools('가락고')[0].name, '가락고등학교');
  const res = await fetch(`${base}/api/schools/search?q=${encodeURIComponent('가락중')}`);
  assert.equal((await res.json()).data[0].name, '가락중학교');
});

test('시간표: 한국 시간 주간·반 구분·주말 제외', () => {
  // 한국은 이미 월요일, UTC는 아직 일요일
  assert.deepEqual(getWeekRange(new Date('2027-03-07T15:30:00Z')), { from: '20270308', to: '20270312' });
  assert.deepEqual(getWeekRange(new Date('2027-03-07T14:30:00Z')), { from: '20270301', to: '20270305' });
  assert.equal(parseClassNumber('2학년 3반'), 3);
  assert.equal(parseClassNumber('특수'), null);
  const row = (CLASS_NM, ALL_TI_YMD, PERIO, ITRT_CNTNT) => ({ CLASS_NM, ALL_TI_YMD, PERIO, ITRT_CNTNT });
  assert.deepEqual(
    rowsToTimetable(
      [
        row('3', '20270308', '1', '수학'),
        row('13', '20270308', '2', '영어'),
        row('03', '20270312', '7', '체육'),
        row('3', '20270313', '1', '토요일'),
        row(null, '20270308', '3', '모름'),
      ],
      '3',
    ),
    { '월-1': '수학', '금-7': '체육' },
  );
});

test('NEIS 오류는 빈 시간표로 숨기지 않고, 데이터 없음은 반대 학기를 본다', async (t) => {
  const school = findSchool('B000012078');
  const semesters = [];
  const reply = (code) => async (url) => {
    semesters.push(new URL(url).searchParams.get('SEM'));
    return Response.json({ RESULT: { CODE: code, MESSAGE: '' } });
  };
  const fetchMock = mock.method(globalThis, 'fetch', reply('INFO-200'));
  t.after(() => fetchMock.mock.restore());
  assert.deepEqual(await fetchTimetable({ school, grade: '1', classNumber: '1' }, new Date('2027-04-01')), {});
  assert.deepEqual(semesters, ['1', '2']);
  fetchMock.mock.mockImplementation(reply('ERROR-290'));
  await assert.rejects(fetchTimetable({ school, grade: '1', classNumber: '1' }), /ERROR-290/);
  // 키가 없으면 전체 중 5줄만 온다.
  fetchMock.mock.mockImplementation(async () =>
    Response.json({
      hisTimetable: [{ head: [{ list_total_count: 36 }] }, { row: Array(5).fill({}) }],
    }),
  );
  await assert.rejects(fetchTimetable({ school, grade: '1', classNumber: '1' }), /NEIS_API_KEY/);
});

test('잘못된 학년·반은 400', async () => {
  for (const q of ['schoolId=x&grade=1&classNumber=1', 'schoolId=B000012078&grade=9&classNumber=1', 'schoolId=B000012078&grade=1']) {
    assert.equal((await fetch(`${base}/api/timetable?${q}`)).status, 400);
  }
});

test('채팅 필터', () => {
  for (const bad of ['씨.발', '010-1234-5678', 'https://a.b', '인스타 @hello', '놀러와 abc.com']) {
    assert.ok(rejectReason(bad), bad);
  }
  for (const good of ['다시 발표할게', '내일 3교시 수학', '2027년 파이팅!']) {
    assert.equal(rejectReason(good), null, good);
  }
});

test('채팅: 모두에게 전달, 기록 없음, 속도 제한', async () => {
  const [a, b] = await Promise.all([join('device-aaaa'), join('device-bbbb')]);
  const got = once(b, 'bubble');
  assert.deepEqual(await send(a, '  안녕   모두 '), { ok: true });
  const [bubble] = await got;
  assert.equal(bubble.text, '안녕 모두');
  assert.ok(!JSON.stringify(bubble).includes('device-aaaa'));

  // 늦게 들어온 사람은 지난 말을 받지 않는다
  const late = await join('device-late');
  let received = 0;
  late.on('bubble', () => (received += 1));
  assert.equal((await send(late, '')).ok, false);
  assert.equal((await send(late, 'ㅋ'.repeat(61))).ok, false);
  assert.equal((await send(late, { a: 1 })).ok, false);
  assert.equal(received, 0);

  for (let i = 0; i < 4; i += 1) assert.equal((await send(a, `말 ${i}`)).ok, true);
  assert.match((await send(a, '여섯 번째')).message, /천천히/);
});

test('채팅: 서로 다른 3명이 신고하면 잠시 막고, 다시 접속해도 막혀 있다', async () => {
  const bad = await join('device-bad1');
  const watchers = await Promise.all([1, 2, 3].map((n) => join(`device-watch${n}`)));
  const got = once(watchers[0], 'bubble');
  await send(bad, '첫 마디');
  const [{ senderId }] = await got;

  // 한 명이 여러 번 눌러도 한 번으로 센다
  for (let i = 0; i < 5; i += 1) watchers[0].emit('report', senderId);
  await send(watchers[0], '확인용');
  assert.equal((await send(bad, '아직 가능')).ok, true);

  watchers[1].emit('report', senderId);
  watchers[2].emit('report', senderId);
  await Promise.all([send(watchers[1], '확인용'), send(watchers[2], '확인용')]);
  assert.match((await send(bad, '이제 안 됨')).message, /신고/);
  bad.close();
  assert.match((await send(await join('device-bad1'), '다시 와도')).message, /신고/);
});

test('채팅: 기기 값이 이상하면 접속을 거절한다', async () => {
  const socket = connect(base, { auth: {}, transports: ['websocket'], reconnection: false });
  sockets.push(socket);
  const [error] = await once(socket, 'connect_error');
  assert.equal(error.message, 'BAD_DEVICE');
});
