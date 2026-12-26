import { useWindowDimensions } from 'react-native';

/** 이 폭부터(펼친 폴더블·태블릿·가로 화면) 탭 바를 왼쪽에 세운다. */
export const WIDE_MIN_WIDTH = 600;
export const SIDE_TAB_WIDTH = 96;
const CONTENT_MAX_WIDTH = 600;

/** 본문 한 단의 폭. 창 크기가 바뀌면(접기·펼치기·분할 화면) 다시 계산된다. */
export function useContentWidth() {
  const { width } = useWindowDimensions();
  const available = width >= WIDE_MIN_WIDTH ? width - SIDE_TAB_WIDTH : width;
  return Math.min(available, CONTENT_MAX_WIDTH);
}
