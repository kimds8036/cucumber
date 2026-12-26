import { readFileSync } from 'node:fs';

/** 전국 중·고등학교. 한 줄이 [id, 이름, 주소, middle|high, 교육청 코드, 학교 코드] */
const schools = JSON.parse(
  readFileSync(new URL('./schools.json', import.meta.url), 'utf8'),
).map(([id, name, address, level, officeCode, schoolCode]) => ({
  id,
  name,
  address,
  level,
  officeCode,
  schoolCode,
}));
const byId = new Map(schools.map((school) => [school.id, school]));

export const findSchool = (id) => byId.get(String(id ?? ''));

/** 이름이 검색어로 시작하는 학교 먼저, 그다음 이름이 짧은 순 */
export function searchSchools(raw, limit = 30) {
  const q = String(raw ?? '').trim();
  if (!q) return [];
  return schools
    .filter((school) => school.name.includes(q))
    .sort(
      (a, b) =>
        b.name.startsWith(q) - a.name.startsWith(q) ||
        a.name.length - b.name.length ||
        a.name.localeCompare(b.name, 'ko'),
    )
    .slice(0, limit)
    .map(({ id, name, address }) => ({ id, name, address }));
}
