import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { beforeEach, test } from 'node:test';

// 휴대폰 저장소를 메모리로 바꾸고, 앱 코드의 확장자 없는 import를 node가 읽게 한다.
const saved = new Map();
globalThis.fakeStorage = {
  getItem: async (key) => saved.get(key) ?? null,
  setItem: async (key, value) => void saved.set(key, value),
  getAllKeys: async () => [...saved.keys()],
};
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@react-native-async-storage/async-storage') {
      return {
        url: 'data:text/javascript,export default globalThis.fakeStorage',
        shortCircuit: true,
      };
    }
    if (specifier === './timerStorage' || specifier === './timerApi') {
      return next(`${specifier}.js`, context);
    }
    return next(specifier, context);
  },
});

const { getTimerDayKey } = await import('./timerStorage.js');
const MIN = 60_000;
let runs = 0;
/** 앱을 새로 켠 것처럼 모듈을 다시 불러온다. */
const openApp = async () => (await import(`./timerApi.js?run=${(runs += 1)}`)).api;
const getDay = async (api, dayKey) =>
  (await api.get('/api/timer/day', { params: { dayKey } })).data.data;

beforeEach(() => saved.clear());

test('과목을 지워도 공부 기록과 시간은 남는다', async () => {
  const api = await openApp();
  const dayKey = getTimerDayKey(new Date());
  const post = (path, body) =>
    api.post(path, { dayKey, ...body }).then((res) => res.data.data);
  const math = await post('/api/timer/subjects', { name: '수학', color: '#fff' });
  const english = await post('/api/timer/subjects', { name: '영어', color: '#000' });
  assert.notEqual(math.id, english.id);
  // 동시에 눌러도 하나도 잃지 않는다.
  await Promise.all([
    post('/api/timer/tasks', { subjectId: math.id, content: 'a', status: 'todo' }),
    post('/api/timer/tasks', { subjectId: math.id, content: 'b', status: 'todo' }),
    post('/api/timer/tasks', { subjectId: english.id, content: 'c', status: 'todo' }),
  ]);
  // 화면은 시작·종료를 ISO 문자열로 보낸다.
  const start = Date.now() - 30 * MIN;
  const iso = (minutes) => new Date(start + minutes * MIN).toISOString();
  await post('/api/timer/day', {
    subjects: [],
    tasks: [],
    sessions: [
      { startedAt: iso(0), endedAt: iso(10), subjectId: math.id },
      { startedAt: iso(10), endedAt: iso(15), kind: 'break' },
    ],
  });
  await api.delete(`/api/timer/subjects/${math.id}`);

  const day = await getDay(api, dayKey);
  assert.deepEqual(day.subjects.map((s) => s.name), ['영어']);
  assert.deepEqual(day.tasks.map((t) => t.content), ['c']);
  assert.equal(day.sessions[0].subjectId, null);
  assert.equal(day.totalElapsedMs, 10 * MIN);
});

test('재는 도중 앱이 꺼지면: 금방 켜면 이어 가고, 늦게 켜면 꺼진 시각에 닫는다', async () => {
  for (const [minutesAway, resumes] of [[5, true], [30, false]]) {
    saved.clear();
    const lastSeen = Date.now() - minutesAway * MIN;
    const dayKey = getTimerDayKey(new Date(lastSeen));
    if (resumes && dayKey !== getTimerDayKey(new Date())) continue; // 새벽 6시 직후
    const open = { startedAtMs: lastSeen - 10 * MIN, endedAtMs: null };
    saved.set('timer:lastSeen', String(lastSeen));
    saved.set(
      `timer:day:${dayKey}`,
      JSON.stringify({ sessions: [open], subjects: [], tasks: [] }),
    );
    const { sessions } = await getDay(await openApp(), dayKey);
    assert.equal(sessions[0].endedAtMs, resumes ? null : lastSeen);
  }
});

test('주간 할 일은 그 주의 것만 나온다', async () => {
  const api = await openApp();
  for (const dayKey of ['2026-12-27', '2026-12-28', '2027-01-03', '2027-01-04']) {
    await api.post('/api/timer/weekly/items', { dayKey, content: dayKey, done: false });
  }
  const res = await api.get('/api/timer/weekly', { params: { weekStart: '2026-12-28' } });
  const { items } = res.data.data;
  assert.deepEqual(items.map((i) => i.dayKey), ['2026-12-28', '2027-01-03']);
  await api.patch(`/api/timer/weekly/items/${items[0].id}`, { done: true });
  await api.delete(`/api/timer/weekly/items/${items[1].id}`);
  const after = await api.get('/api/timer/weekly', { params: { weekStart: '2026-12-28' } });
  assert.deepEqual(after.data.data.items.map((i) => i.done), [true]);
});

test('공부 잔디는 그 달 기록을 초로 센다', async () => {
  saved.set('timer:day:2026-11-30', JSON.stringify({ sessions: [{ startedAtMs: 0, endedAtMs: MIN }] }));
  saved.set('timer:day:2026-12-01', JSON.stringify({ sessions: [{ startedAtMs: 0, endedAtMs: 2 * MIN }] }));
  const api = await openApp();
  const res = await api.get('/api/timer/study-grass', { params: { year: 2026, month: 12 } });
  assert.deepEqual(res.data.data, {
    secondsByDay: { '2026-12-01': 120 },
    memberSince: '2026-11-30',
  });
});
