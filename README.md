# Youth Paper (lite)

로그인 없이 쓰는 학생용 앱. 기능은 세 가지다.

- **타이머**: 공부 시간, 뽀모도로, 할 일, 공부 잔디. 휴대폰에만 저장한다.
- **시간표**: 학교·학년·반을 고르면 NEIS에서 불러온다. 고칠 수 있고 홈 화면 위젯으로도 보인다.
- **두둥실**: 모두가 한 방에 모이는 채팅. 말은 약 8초 떠 있다가 사라지고 저장하지 않는다.

예전 앱(2.0.9) 전체는 `archive/youth-paper-2.0.9` 브랜치에 있다.

## 구조

| 폴더 | 내용 |
|---|---|
| `back/` | Express + socket.io. 학교 검색, 시간표 조회, 채팅 전달. DB가 없다 |
| `front/` | Expo 앱(iOS·Android). `App.js`가 탭과 화면을 묶는다 |
| `front/modules/youth-paper-widget/` | 시간표 위젯 네이티브 코드 |

## 실행

Node 22가 필요하다. NEIS 키가 없으면 시간표 불러오기만 오류가 난다.

```bash
cd back && npm install && cp .env.example .env   # NEIS_API_KEY 입력
npm run dev

cd front && npm install
npm run web                  # 브라우저 미리보기 (위젯 제외)
npm run android:device:dev   # 안드로이드 기기. 먼저 adb reverse tcp:3000 tcp:3000
```

테스트는 `back`과 `front`에서 각각 `npm test`.

브랜치를 예전 앱과 오갈 때는 `front`와 `back`에서 `npm install`을 다시 한다. 라이브러리가 서로 다르다.

## 배포

- 백엔드: **새** Railway 서비스를 만든다. 루트 폴더 `back`, 브랜치 `youth-paper-lite`, 변수 `NEIS_API_KEY`. 예전 앱이 쓰는 develop/production 서비스에 연결하면 예전 앱이 멈춘다. 채팅 상태가 메모리에 있으므로 인스턴스는 1대로 둔다.
- 앱: `front/.env.production`에 `EXPO_PUBLIC_API_URL=<새 서비스 주소>`를 적고 `npm run android:aab:prod` 또는 `npm run ios:ipa:prod`.

출시 전에 할 일은 [2027 대응 계획](front/docs/2027_대응_계획.md)에 있다.
