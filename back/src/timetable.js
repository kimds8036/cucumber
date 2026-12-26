/** NEIS 시간표 허브: 중학 misTimetable / 고등 hisTimetable */
const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
const PAGE_SIZE = 1000;
const MAX_PAGES = 20;

const KST_MS = 9 * 60 * 60 * 1000;
const ymd = (date) => date.toISOString().slice(0, 10).replaceAll('-', '');

/** 한국 시간 기준 이번 주 월~금. 서버(Railway)는 UTC로 돈다. */
export function getWeekRange(now = new Date()) {
  const kst = new Date(now.getTime() + KST_MS);
  const day = kst.getUTCDay();
  kst.setUTCDate(kst.getUTCDate() + (day === 0 ? -6 : 1 - day));
  const from = ymd(kst);
  kst.setUTCDate(kst.getUTCDate() + 4);
  return { from, to: ymd(kst) };
}

/** NEIS 학급명("3", "03", "2학년 3반") → 반 번호. 읽을 수 없으면 null */
export function parseClassNumber(raw) {
  const match = /^(\d+)$|(\d+)\s*반$/.exec(String(raw ?? '').trim());
  return match ? Number(match[1] ?? match[2]) : null;
}

/** NEIS row → { '월-1': '수학' }. 다른 반이나 반을 알 수 없는 row는 버린다. */
export function rowsToTimetable(rows, classNumber) {
  const cells = {};
  for (const row of rows) {
    if (parseClassNumber(row.CLASS_NM) !== Number(classNumber)) continue;
    const period = Number(row.PERIO);
    const subject = String(row.ITRT_CNTNT ?? '').trim();
    const date = /^(\d{4})(\d{2})(\d{2})$/.exec(row.ALL_TI_YMD ?? '');
    if (!date || !subject || !(period >= 1 && period <= 20)) continue;
    const day = new Date(Date.UTC(+date[1], date[2] - 1, +date[3])).getUTCDay();
    if (day === 0 || day === 6) continue;
    cells[`${DAY_LABELS[day]}-${period}`] = subject;
  }
  return cells;
}

async function fetchRows(school, grade, semester, { from, to }) {
  const hub = school.level === 'middle' ? 'misTimetable' : 'hisTimetable';
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const query = new URLSearchParams({
      KEY: process.env.NEIS_API_KEY ?? '',
      Type: 'json',
      pIndex: page,
      pSize: PAGE_SIZE,
      ATPT_OFCDC_SC_CODE: school.officeCode,
      SD_SCHUL_CODE: school.schoolCode,
      GRADE: grade,
      SEM: semester,
      TI_FROM_YMD: from,
      TI_TO_YMD: to,
    });
    const res = await fetch(`https://open.neis.go.kr/hub/${hub}?${query}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`NEIS HTTP ${res.status}`);
    const json = await res.json();
    // INFO-200 = 해당 데이터 없음. 그 밖의 코드는 키 오류·한도 초과라 빈 시간표로 숨기지 않는다.
    const code = json.RESULT?.CODE;
    if (code === 'INFO-200') break;
    if (code) throw new Error(`NEIS ${code}: ${json.RESULT.MESSAGE}`);
    const rows = [json[hub]?.[1]?.row ?? []].flat();
    all.push(...rows);
    if (rows.length === PAGE_SIZE) continue;
    // 인증키가 없으면 NEIS가 앞 5줄만 준다. 다른 반만 받아 놓고 "시간표 없음"이라고 하지 않게 한다.
    const total = json[hub]?.[0]?.head?.[0]?.list_total_count ?? all.length;
    if (all.length < total) {
      throw new Error(`NEIS가 ${total}줄 중 ${all.length}줄만 줬어요. NEIS_API_KEY를 확인하세요.`);
    }
    break;
  }
  return all;
}

export async function fetchTimetable({ school, grade, classNumber }, now = new Date()) {
  const week = getWeekRange(now);
  const month = Number(week.from.slice(4, 6));
  const semester = month >= 3 && month <= 7 ? 1 : 2;
  let rows = await fetchRows(school, grade, semester, week);
  // 개학 직전(2월·8월)에는 학교마다 학기가 어긋나서 반대 학기도 한 번 본다.
  if (!rows.length) rows = await fetchRows(school, grade, 3 - semester, week);
  return rowsToTimetable(rows, classNumber);
}
