/** 학교·학년·반과 시간표. 이 휴대폰에만 저장하고, 저장할 때마다 홈 화면 위젯도 갱신한다. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFromServer } from './server';
import { syncTimetableWidgetFromFlat } from './widget/widgetBridge';

const KEY = '@lite_timetable_v1';
const EMPTY = { school: null, grade: null, classNumber: null, timetable: {} };

export async function loadTimetable() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
}

export async function saveTimetable(patch) {
  const next = { ...(await loadTimetable()), ...patch };
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  await syncTimetableWidgetFromFlat(next.timetable);
  return next;
}

export const resetTimetable = () => saveTimetable(EMPTY);

export const searchSchools = (q) => getFromServer('/api/schools/search', { q });

/** 이번 주 학교 시간표. 방학·시험 기간처럼 NEIS에 없으면 null */
export async function fetchSchoolTimetable({ school, grade, classNumber }) {
  const { timetable } = await getFromServer('/api/timetable', {
    schoolId: school.id,
    grade,
    classNumber,
  });
  return Object.keys(timetable).length > 0 ? timetable : null;
}
