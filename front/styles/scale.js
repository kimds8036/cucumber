/** 기준 폭 375. 펼친 폴더블·태블릿에서 글자와 버튼이 거대해지지 않게 큰 폰(430)까지만 키운다. */
export const getScale = (width) => Math.min(width, 430) / 375;
