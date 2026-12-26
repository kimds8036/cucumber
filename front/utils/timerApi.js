/**
 * 타이머 데이터를 이 휴대폰 안에만 저장한다.
 * 타이머 화면들이 쓰던 서버 API(/api/timer/*)와 같은 모양으로 답해서 화면 코드는 그대로 쓴다.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTimerDayKey, normalizeSessionsArray } from './timerStorage';

const DAY_PREFIX = 'timer:day:';
const WEEKLY_KEY = 'timer:weekly';
const LAST_SEEN_KEY = 'timer:lastSeen';
/** 앱이 꺼졌다가 이 시간 안에 다시 켜지면 재던 공부를 이어 간다. */
const RESUME_WITHIN_MS = 15 * 60 * 1000;
/** useTimerDay가 이어서 재는 한도(TIMER_RECOVER_OPEN_SESSION_MAX_SECONDS)와 같다. */
const RESUME_MAX_SESSION_MS = 60 * 60 * 1000;

const readJson = async (key, fallback) => {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
};
const writeJson = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));

const emptyDay = () => ({ sessions: [], subjects: [], tasks: [] });
const readDay = (dayKey) => readJson(DAY_PREFIX + dayKey, emptyDay());
const writeDay = (dayKey, day) => writeJson(DAY_PREFIX + dayKey, day);

let lastId = 0;
const nextId = () => {
  lastId = Math.max(lastId + 1, Date.now());
  return lastId;
};

export const sumStudyMs = (sessions) =>
  sessions.reduce(
    (sum, s) =>
      s.kind === 'break' || s.endedAtMs == null
        ? sum
        : sum + Math.max(0, s.endedAtMs - s.startedAtMs),
    0,
  );

const upsertById = (saved, incoming) => {
  const byId = new Map(saved.map((item) => [item.id, item]));
  incoming.forEach((item) => byId.set(item.id, item));
  return [...byId.values()];
};

/** 과목·할 일은 오늘 것만 고칠 수 있다. 새벽 6시 직후에는 화면이 아직 어제일 수 있어 어제도 본다. */
async function editRecentDay(has, edit) {
  const now = Date.now();
  for (const at of [now, now - 24 * 60 * 60 * 1000]) {
    const dayKey = getTimerDayKey(new Date(at));
    const day = await readDay(dayKey);
    if (has(day)) {
      await writeDay(dayKey, edit(day));
      return;
    }
  }
}

/** 재는 도중 앱이 꺼졌으면, 마지막으로 살아 있던 시각에 기록을 닫는다. */
async function closeAbandonedSession() {
  const lastSeen = Number(await AsyncStorage.getItem(LAST_SEEN_KEY));
  if (!lastSeen) return;
  const now = Date.now();
  const dayKey = getTimerDayKey(new Date(lastSeen));
  const day = await readDay(dayKey);
  const canResume = (s) =>
    dayKey === getTimerDayKey(new Date(now)) &&
    now - lastSeen <= RESUME_WITHIN_MS &&
    now - s.startedAtMs <= RESUME_MAX_SESSION_MS;
  if (!day.sessions.some((s) => s.endedAtMs == null && !canResume(s))) return;
  await writeDay(dayKey, {
    ...day,
    sessions: day.sessions.map((s) =>
      s.endedAtMs == null && !canResume(s)
        ? { ...s, endedAtMs: Math.max(s.startedAtMs, lastSeen) }
        : s,
    ),
  });
}

const routes = {
  'GET /day': async ({ dayKey }) => {
    const day = await readDay(dayKey);
    return { ...day, totalElapsedMs: sumStudyMs(day.sessions) };
  },
  'POST /day': async ({ dayKey, sessions, subjects, tasks }) => {
    const day = await readDay(dayKey);
    await writeDay(dayKey, {
      sessions: normalizeSessionsArray(sessions, dayKey),
      subjects: upsertById(day.subjects, subjects),
      tasks: upsertById(day.tasks, tasks),
    });
  },
  'POST /subjects': async ({ dayKey, name, color }) => {
    const subject = { id: nextId(), name, color };
    const day = await readDay(dayKey);
    await writeDay(dayKey, { ...day, subjects: [...day.subjects, subject] });
    return subject;
  },
  'DELETE /subjects': (_params, id) =>
    editRecentDay(
      (day) => day.subjects.some((s) => s.id === id),
      (day) => ({
        subjects: day.subjects.filter((s) => s.id !== id),
        tasks: day.tasks.filter((t) => t.subjectId !== id),
        // 공부 기록은 남기고 과목 연결만 끊는다.
        sessions: day.sessions.map((s) =>
          s.subjectId === id ? { ...s, subjectId: null } : s,
        ),
      }),
    ),
  'POST /tasks': async ({ dayKey, subjectId, content, status }) => {
    const task = { id: nextId(), subjectId, content, status };
    const day = await readDay(dayKey);
    await writeDay(dayKey, { ...day, tasks: [...day.tasks, task] });
    return task;
  },
  'PATCH /tasks': ({ status }, id) =>
    editRecentDay(
      (day) => day.tasks.some((t) => t.id === id),
      (day) => ({
        ...day,
        tasks: day.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
      }),
    ),
  'DELETE /tasks': (_params, id) =>
    editRecentDay(
      (day) => day.tasks.some((t) => t.id === id),
      (day) => ({ ...day, tasks: day.tasks.filter((t) => t.id !== id) }),
    ),
  'POST /heartbeat': () => AsyncStorage.setItem(LAST_SEEN_KEY, String(Date.now())),
  // 화면(useTimerDay)이 직접 닫고 저장한다.
  'POST /session/close-incomplete': async () => {},
  'GET /study-grass': async ({ year, month }) => {
    const keys = (await AsyncStorage.getAllKeys())
      .filter((key) => key.startsWith(DAY_PREFIX))
      .sort();
    const prefix = `${DAY_PREFIX}${year}-${String(month).padStart(2, '0')}-`;
    const secondsByDay = {};
    for (const key of keys.filter((k) => k.startsWith(prefix))) {
      const { sessions } = await readJson(key, emptyDay());
      const seconds = Math.floor(sumStudyMs(sessions) / 1000);
      if (seconds > 0) secondsByDay[key.slice(DAY_PREFIX.length)] = seconds;
    }
    return { secondsByDay, memberSince: keys[0]?.slice(DAY_PREFIX.length) };
  },
  'GET /weekly': async ({ weekStart }) => {
    const end = new Date(`${weekStart}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 7);
    const endKey = end.toISOString().slice(0, 10);
    const items = await readJson(WEEKLY_KEY, []);
    return {
      items: items.filter((i) => i.dayKey >= weekStart && i.dayKey < endKey),
    };
  },
  'POST /weekly/items': async ({ dayKey, content, done }) => {
    const item = { id: nextId(), dayKey, content, done };
    await writeJson(WEEKLY_KEY, [...(await readJson(WEEKLY_KEY, [])), item]);
    return item;
  },
  'PATCH /weekly/items': async ({ done }, id) => {
    const items = await readJson(WEEKLY_KEY, []);
    await writeJson(WEEKLY_KEY, items.map((i) => (i.id === id ? { ...i, done } : i)));
  },
  'DELETE /weekly/items': async (_params, id) => {
    const items = await readJson(WEEKLY_KEY, []);
    await writeJson(WEEKLY_KEY, items.filter((i) => i.id !== id));
  },
};

// 읽고 고쳐 쓰는 작업이 겹치면 한쪽이 사라지므로 한 줄로 세운다.
let queue = null;
function call(method, path, params = {}) {
  const [, route, id] = /^\/api\/timer(\/.*?)(?:\/(\d+))?$/.exec(path);
  const run = () => routes[`${method} ${route}`](params, Number(id));
  queue ??= closeAbandonedSession().catch(() => {});
  const result = queue.then(run).then((data) => ({ data: { data } }));
  queue = result.catch(() => {});
  return result;
}

export const api = {
  get: (path, options) => call('GET', path, options?.params),
  post: (path, body) => call('POST', path, body),
  patch: (path, body) => call('PATCH', path, body),
  delete: (path) => call('DELETE', path),
};
