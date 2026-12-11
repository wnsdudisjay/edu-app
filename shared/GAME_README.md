# 피자 체인 키우기 게임 (game.js) 넣는 방법

공부해서 번 코인과 게임 돈으로 피자 가게를 노점에서 세계 체인까지 키우는 방치형 경영 게임이에요. 게임 전체가 `shared/game.js` 파일 하나에 들어 있어요. 학습 앱은 "공부를 마쳤는지", "코인이 몇 개인지", "저장"만 알려 주면 돼요.

- 처음 만든 앱: 피자 수학 교실 (CM school 프로젝트)
- 파일 버전: `PizzaGame.VERSION = '2026-12-09'`

## 두 앱이 게임을 함께 쓰는 규칙

1. `game.js`는 두 앱에서 **똑같은 파일**로 써요. 한쪽 앱에서만 고치지 않아요.
2. 게임을 바꾸고 싶으면 한 프로젝트에서 `game.js`를 고치고, 파일 맨 위의 `VERSION` 날짜를 바꿔요.
3. 고친 `game.js`를 다른 프로젝트에도 올리고 "game.js를 이 파일로 바꾸고 다시 게시해 줘"라고 요청해요.
4. 연결 규칙(아래 `init`에 넘기는 항목)이 그대로면 앱 쪽 코드는 고칠 필요가 없어요.
5. 앱마다 다르게 하고 싶은 것(예: 진행 속도)은 숫자를 직접 바꾸지 말고, `init`에 설정 항목을 추가하는 식으로 고쳐요. 그래야 두 앱이 같은 파일을 계속 쓸 수 있어요.

## 1. 파일 넣기

`index.html`에서 앱 코드보다 먼저 불러와요.

```html
<script src="../shared/game.js"></script>
<script src="js/app.js"></script>
```

게임 전용 스타일(`.scene`, `.up`, `.money`, `.vip` 등)은 `game.js`가 `<style id="pz-css">`로 직접 넣어요.

## 2. 앱 상태에 들어가야 하는 것

게임은 `host.state()`가 돌려주는 객체에서 아래 항목을 읽고 써요.

| 항목 | 누가 관리 | 뜻 |
|---|---|---|
| `biz` | 게임 | 가게 진행 전체. `PizzaGame.BIZ0()`로 만들고 `PizzaGame.normalize()`로 정리 |
| `coins` | 앱이 벌고, 게임이 씀 | 공부 코인. 게임은 아이템을 살 때만 빼요 |
| `coinLog` | 앱, 게임 | 코인 기록 배열. 게임은 `{ d, n: -가격, why }`를 앞에 넣어요 |
| `shop` | 게임 | `{ name, theme, chef }` 가게 이름, 색(0~3), 요리사(0~3) |
| `gameMin` | 앱 | 하루 게임 시간(분), 보호자 설정 |

`biz` 안의 내용: `ph`(단계), `money`(게임 돈), `lv`(테이블·가격·속도), `unl`(코인 아이템), `br`(지점 수), `brand`(광고), `rep`(명성), `legacy`(예전 도시 수입), `cred`(수익을 받은 날짜), `exc`(예외 날), `excPlay`(예외 날 게임 허용).

## 3. 연결하기: `PizzaGame.init(host)`

앱의 함수들이 다 정의된 뒤, 앱을 시작하기 전에 한 번 불러요.

```js
PizzaGame.init({
  state: () => S,                          // 앱 상태 객체 (위 표의 항목이 들어 있는 것)
  studied: dateKey => !!S.days[dateKey]?.done, // 그날(YYYY-MM-DD) 공부를 끝냈는지
  played: () => day().game || 0,           // 오늘 쓴 게임 시간(초)
  addPlayed: () => { day().game = (day().game || 0) + 1; }, // 게임 시간 1초 더하기
  progress: () => 0.5,                     // (선택) 오늘 학습 진행률 0~1, 가게가 닫혀 있을 때 막대로 보여 줌
  preview: () => !!PREVIEW,                // 보호자 체험 모드인지 (체험 중에는 시간 제한 없음, 저장 안 함)
  active: () => view === 'shop',           // 지금 가게 화면을 보고 있는지 (아닐 때는 돈이 쌓이지 않음)
  save,                                    // 상태 저장
  toast: msg => {},                        // 짧은 알림
  sheet: (html, bind) => {},               // 아래에서 올라오는 창. [data-close] 버튼을 누르면 닫혀야 함
  coinsChanged: () => {},                  // (선택) 코인 숫자가 바뀌었을 때 상단 표시 갱신
  rerender: () => shell(),                 // 지금 화면 전체 다시 그리기 (가게 이름 변경, 관리자 카드 변경 후)
  goStudy: () => go('home')                // (선택) 닫힌 가게의 "오늘 학습으로" 버튼
});
```

## 4. 앱에서 부르는 함수

| 함수 | 언제 |
|---|---|
| `PizzaGame.normalize()` | 앱 시작, 백업 불러오기, 합치기, 초기화 뒤 |
| `PizzaGame.render(el)` | 가게 탭을 열 때. 공부한 날·예외 날의 영업 수익을 이때 지급하고, 게임 시간 동안 1초마다 돈이 쌓여요 |
| `PizzaGame.stop()` | 가게 화면을 떠날 때마다 (화면을 다시 그릴 때 먼저 부르면 돼요) |
| `PizzaGame.scene(true)` | 처음 가게 만들기 화면의 노점 그림 (SVG 문자열). 가게 이름 글자는 `#pz-sign` |
| `PizzaGame.adminCard()` | 보호자 화면에 넣을 "가게 예외 날" 카드 HTML |
| `PizzaGame.startPreview()` | 보호자 체험 모드 시작 때 코인 500개와 이사할 만큼의 돈을 줌 (앱이 먼저 상태를 복사해 두고 끝날 때 되돌려야 해요) |
| `PizzaGame.mergeBiz(old.biz, new.biz, merged.biz)` | 두 기기 기록을 합칠 때. 앞선 쪽 진행을 쓰고 예외 날·지급 날짜는 합쳐요 |
| `PizzaGame.THEMES`, `PizzaGame.CHEFS` | 가게 색과 요리사 목록 (처음 가게 만들기 화면용) |
| `PizzaGame.isOpen()` | 지금 게임을 할 수 있는지 |

## 5. 앱이 갖고 있어야 하는 기본 스타일

게임 화면은 앱의 기본 스타일을 같이 써요. 피자 수학 교실의 `index.html` `<style>`에서 아래를 그대로 가져오면 돼요.

- CSS 변수: `--bg`, `--paper`, `--ink`, `--mute`, `--line`, `--tom`, `--tom2`, `--bas`, `--bas2`, `--che`, `--che2`, `--sky`
- 클래스: `.card`, `.stack`, `.row`, `.grid2`, `.btn` (`.alt`, `.g`, `.y`), `.chip` (`.on`), `.badge` (`.lv3`), `.bar`, `.small`, `.mute`, `.pop`, `.sheet`
- 글꼴: Jua (제목, 가게 간판), Noto Sans KR

## 6. 버튼과 아이디 이름

앱과 겹치지 않게 게임은 `data-pz*` 속성과 `pz-` 아이디만 써요. 앱에서는 `data-pz`, `data-pzup`, `data-pzunl`, `data-pzth`, `data-pzch`, `data-pzexdel`, `pz-`로 시작하는 아이디를 쓰지 마세요. 게임은 자기 클릭만 직접 처리해요.

## 7. 게임 규칙과 진행 속도

- 공부한 날(또는 보호자가 정한 예외 날)마다 20분치 영업 수익. 게임 시간에는 1초마다 수입, 가끔 단골 손님 팁.
- 돈: 테이블, 가격, 굽는 속도, 지점, 이사. 코인: 메뉴·직원·설비·인테리어 18가지와 브랜드 광고 (이사해도 남음).
- 노점 → 푸드트럭 → 동네 피자집 → 싱가포르 레스토랑(체인) → 지점 5곳마다 다음 도시 (쿠알라룸푸르, 서울, 도쿄, 시드니, 런던, 뉴욕, 파리, 두바이, 나폴리 … 달 기지, 화성 기지).
- 이사하면 테이블·가격·속도·지점은 처음부터, 명성 +1로 수입이 영원히 25% 늘어요.

시뮬레이션 기준 진행 속도 (공부한 날 수, 하루 게임 7분):

| 하루 코인 | 푸드트럭 | 레스토랑 | 두 번째 도시 |
|---|---|---|---|
| 30개 | 11일 | 47일 | 약 130일 |
| 50개 | 8일 | 35일 | 약 65일 |
| 80개 | 7일 | 27일 | 약 46일 |

저학년 앱의 하루 코인이 크게 다르면 속도도 달라져요. 그때는 위 5번 규칙대로 설정 항목을 추가해서 조정해요.

## 8. 가장 작은 예

```html
<div id="root"></div>
<script src="../shared/game.js"></script>
<script>
const S = { coins: 120, coinLog: [], shop: { name: 'Mini Pizza', theme: 1, chef: 2 }, gameMin: 5, days: { '2026-12-09': { done: true } } };
let played = 0;
PizzaGame.init({ state: () => S, studied: k => !!S.days[k]?.done, played: () => played, addPlayed: () => played++,
  preview: () => false, active: () => true, save: () => {}, toast: m => console.log(m),
  sheet: h => { const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = h; document.body.appendChild(d); },
  rerender: () => PizzaGame.render() });
PizzaGame.normalize();
PizzaGame.render(document.getElementById('root'));
</script>
```
