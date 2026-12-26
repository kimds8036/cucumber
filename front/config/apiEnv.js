/**
 * @returns {'development' | 'production'}
 */
export function resolveAppEnv(env = process.env) {
  const appEnv = (env.APP_ENV || env.EXPO_PUBLIC_APP_ENV || '')
    .trim()
    .toLowerCase();
  if (appEnv === 'production' || appEnv === 'prod') return 'production';
  if (appEnv === 'development' || appEnv === 'develop' || appEnv === 'dev') {
    return 'development';
  }

  const easProfile = (env.EAS_BUILD_PROFILE || '').trim().toLowerCase();
  if (easProfile === 'production') return 'production';

  if (env.NODE_ENV === 'production') return 'production';

  return 'development';
}

/** 새 백엔드 주소(EXPO_PUBLIC_API_URL). 빌드할 때 앱 안에 박힌다. */
export function resolveApiBaseUrl(env = process.env) {
  const url = (env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
  if (resolveAppEnv(env) !== 'production') return url || 'http://localhost:3000';
  if (!url.startsWith('https://')) {
    throw new Error(
      'EXPO_PUBLIC_API_URL에 새 백엔드의 https 주소를 넣어야 스토어용으로 빌드할 수 있어요. (front/.env.example 참고)',
    );
  }
  return url;
}
