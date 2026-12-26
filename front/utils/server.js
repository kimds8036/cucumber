import Constants from 'expo-constants';

export const SERVER_URL = Constants.expoConfig.extra.apiBaseUrl;

const TIMEOUT_MS = 20_000;

/** 서버에서 data를 받는다. 실패하면 그대로 보여 줘도 되는 문구로 던진다. */
export async function getFromServer(path, params) {
  const query = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let body;
  try {
    const res = await fetch(`${SERVER_URL}${path}?${query}`, {
      signal: controller.signal,
    });
    body = await res.json();
  } catch {
    throw new Error('서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.');
  } finally {
    clearTimeout(timer);
  }
  if (!body.success) throw new Error(body.message || '잠시 후 다시 시도해 주세요.');
  return body.data;
}
