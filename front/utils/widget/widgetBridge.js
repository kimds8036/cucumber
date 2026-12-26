import { NativeModules, Platform } from 'react-native';
import { buildTimetableWidgetPayload } from './timetablePayload.js';

function getNativeModule() {
  try {
    // eslint-disable-next-line global-require, import/no-unresolved
    const mod = require('youth-paper-widget');
    const api = mod?.default || mod?.YouthPaperWidget || mod;
    // stub 의 write* 가 있어도 isAvailable=false 면 미연결로 취급
    if (api && api.isAvailable === false) return null;
    if (api?.isAvailable === true) return api;
    if (api?.writeMealPayload && api.isAvailable !== false) {
      // 구버전 stub 호환: isAvailable 없으면 NativeModules 로 재확인
      if (NativeModules.YouthPaperWidget) return api;
      return null;
    }
  } catch {
    // module not linked
  }
  return NativeModules.YouthPaperWidget || null;
}

async function callNative(method, ...args) {
  const native = getNativeModule();
  if (!native || typeof native[method] !== 'function') {
    if (__DEV__) {
      console.warn(
        `[WidgetBridge] skip ${method} (native unavailable — podspec/autolink 확인)`,
      );
    }
    return false;
  }
  try {
    await native[method](...args);
    return true;
  } catch (e) {
    if (__DEV__) {
      console.warn(`[WidgetBridge] ${method} failed:`, e?.message || e);
    }
    return false;
  }
}

export async function writeTimetablePayload(payload) {
  return callNative('writeTimetablePayload', JSON.stringify(payload));
}

export async function writePeriodTimeSettings(payload) {
  return callNative('writePeriodTimeSettings', JSON.stringify(payload));
}

export async function reloadWidgets() {
  return callNative('reloadWidgets');
}

export async function clearAuthMirror() {
  return callNative('clearAuthMirror');
}

export async function scheduleWidgetBackgroundRefresh() {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  return callNative('scheduleBackgroundRefresh');
}

/** 시간표 flat → 위젯 동기화 (null/빈 객체면 empty 안내) */
export async function syncTimetableWidgetFromFlat(flat, opts = {}) {
  const payload = buildTimetableWidgetPayload(flat, opts);
  const wrote = await writeTimetablePayload(payload);
  await reloadWidgets();
  await scheduleWidgetBackgroundRefresh();
  return wrote;
}
