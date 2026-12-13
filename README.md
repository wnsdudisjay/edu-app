# 피자 학습 앱

공부로 키우는 피자 가게 게임이 들어 있는 학습 웹앱 두 개. 앱마다 학습자, 기록, 코인, 가게가 따로예요.

| 앱 | 주소 | 저장 키 |
|---|---|---|
| 첫 화면 (앱 고르기) | https://wnsdudisjay.github.io/edu-app/ | |
| 피자 수학 교실 (고학년) | https://wnsdudisjay.github.io/edu-app/math/ | `pizza-math-v1` |
| 피자 수학 교실 주니어 (민하) | https://wnsdudisjay.github.io/edu-app/minha/ | `pizza-junior-v1` |

- 설치: 태블릿 Chrome에서 앱 주소를 열고 메뉴 > "홈 화면에 추가". 한 번 열면 인터넷 없이도 열려요.
- 기록은 먼저 기기 브라우저(localStorage)에 저장돼요. 두 앱은 같은 사이트라 저장 키를 꼭 다르게 써야 해요.
- 수학 앱은 관리자 모드에서 동기화 계정(이메일+비밀번호, 또는 Google)으로 로그인하면 Firebase(Firestore)에 `users/{uid}/apps/math` 문서로 동기화돼요. 보안 규칙은 `firestore.rules` (Firebase 콘솔 > Firestore > 규칙 탭에 붙여 넣기).

## 폴더

| 폴더 | 내용 |
|---|---|
| `math/` | 고학년 앱: `index.html`, `js/gen.js` 문제 생성기, `js/app.js` 학습 흐름·저장·리포트·백업, `sw.js`·`manifest.webmanifest`·`icons/` 설치와 오프라인 |
| `minha/` | 주니어 앱 (같은 구조, 초등 3학년 수학·과학) |
| `shared/game.js` | 피자 가게 게임. 두 앱이 같이 써요. 앱마다 다른 점은 `PizzaGame.init` 옵션으로. `shared/GAME_README.md` 참고 |
| `shared/cloud.js`, `shared/firebase/` | Firebase 로그인과 동기화 (Firebase SDK 13.5.0 인증 부분만 포함, Firestore는 REST로 접근) |
| `firestore.rules` | Firestore 보안 규칙 (콘솔에 직접 붙여 넣어야 적용돼요) |
| `index.html` | 앱 고르는 첫 화면 |
| `sw.js` | 예전 루트 주소의 오프라인 기능을 지우는 용도 |

## 백업과 기록 옮기기

- 앱에서: "오늘 기록 보내기" 또는 관리자(보호자) 모드 > 백업 코드 복사 / 백업 파일로 저장.
- 새 기기 첫 화면: "예전 앱의 기록이 있나요?"에 코드를 붙여 넣거나 파일 선택.
- 각 앱은 다른 앱의 백업 코드를 받지 않아요.

## 업데이트

`main`에 올라가면 GitHub Pages가 1~2분 안에 다시 배포해요. 기기는 다음에 앱을 열 때 새 버전을 받아요.
학습 기록을 모든 기기에서 한 번 지우려면 `math/js/app.js`의 `RESET` 값을 바꿔요. 주니어 앱(`minha/`)에는 `RESET`이 없어요. 보호자 모드 > 학습 기록 초기화를 써요.
앱 파일을 바꿀 때는 그 앱의 `sw.js` 캐시 이름(`CACHE`) 숫자도 올려요.

## 학습 현황 읽기 (Claude용, 읽기 전용)

`tools/read_progress.py`가 Firebase에서 수학 앱 기록을 읽어 요약해요 (표준 라이브러리만 사용).

1. Firebase 콘솔 > Authentication > 사용자 > 사용자 추가: 이메일 `claude-reader@example.com`, 비밀번호는 새로 정하기.
2. Firestore > 규칙: `firestore.rules` 내용으로 게시 (이 계정은 `users/*/apps/*` 읽기만 가능, 쓰기 불가).
3. Claude 클라우드 환경 변수: `EDUAPP_READER_EMAIL=claude-reader@example.com`, `EDUAPP_READER_PASSWORD=<비밀번호>`. 새 세션부터 적용돼요.

실행: `python3 tools/read_progress.py` (요약 마크다운), `--json` (요약 JSON), `--raw` (저장된 전체 상태), `--file <파일>` (백업 코드나 JSON 파일).

요약 필드: 최근 14일 날짜별 모드·분·문제·정답·힌트·완료·검산 잘못 고름, 틀린 이유 합계, 단원별 숙련도(0~4: 시작 전, 시도함, 익숙함, 능숙함, 마스터)·난이도·시도·정답률·마지막 날짜, 복습 대기 수와 단원, 최근 생각 노트(완성한 핵심 문장, 칩 정답 수와 직접 쓴 빈칸 수 또는 핵심어 결과, 전략, 맞힘), 말로 설명하기(날짜, 단원, 글, 맞힌·빠진 핵심어), 이번 주 집중 단원, 코인, 연속 출석, 가게 단계.
