# 규칙

- 모든 대답은 한국어로 쓴다. 코드, 명령어, 파일 경로, 고유명사는 원문 그대로 둔다.
- 프로젝트 설명과 실행 방법은 README.md, 출시 전 할 일은 front/docs/2027_대응_계획.md에 있다.
- 이 브랜치의 `back/`을 `develop`, `production`, `main`에 넣지 않는다. 예전 앱 사용자가 쓰는 서버가 멈춘다.
- 로그인, 개인정보 수집, 채팅 저장을 넣지 않는다. 필요해지면 먼저 사용자에게 묻고 개인정보 처리방침도 함께 고친다.
- 확인·안내 팝업은 `Alert.alert`(내부가 `AlertHost`)나 `AppPopupModal`을 쓴다.
- 화면 폭은 `useWindowDimensions` 대신 `useContentWidth`로 읽는다. 폴더블과 태블릿에서 본문이 늘어나지 않게 한다.

## graphify

graphify-out/graph.json이 있으면 코드를 찾기 전에 `graphify query "<질문>"`을 먼저 쓴다. 관계는 `graphify path "<A>" "<B>"`, 개념은 `graphify explain "<개념>"`. 코드를 고친 뒤에는 `graphify update .`로 갱신한다. graphify CLI는 노트북마다 따로 설치해야 한다.
