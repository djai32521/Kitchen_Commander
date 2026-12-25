# 🍳 키친 커맨더 (Kitchen Commander)

“감자 껍질 벗기고 삶아서 으깨 줘.” 글이나 카드로 주방 도구 100개에게 순서를 지시해 손님 주문을 완성하는 명령 퍼즐입니다. API 키 없이 글 명령까지 모두 동작합니다.

**바로 플레이:** https://djai32521.github.io/Kitchen_Commander/
**데모 모드(AI 손님을 사전 준비된 예시로 체험):** https://djai32521.github.io/Kitchen_Commander/?demo

![키친 커맨더 게임 화면](docs/game_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| 💬 글 명령 | 한국어·영어 문장을 읽어 도구, 재료, 동작을 나눠 줄 세웁니다. 도구 이름을 빼면 알맞은 도구가 나옵니다 |
| 🃏 카드 명령 | 재료를 고르고 도구 카드를 누르면 같은 명령이 됩니다. 글자판 없이 터치만으로 끝까지 할 수 있습니다 |
| 🔪 도구 100개 | 25가지 일마다 도구 4개. 속도, 전기 사용, 소음이 다르고 주문마다 한 번씩만 쓸 수 있습니다 |
| 🧪 요리 규칙 | 딱딱한 감자는 으깨지지 않고, 껍데기째 구운 달걀은 터집니다. 순서가 틀리면 그 자리에서 사고가 납니다 |
| 🧾 주문 15건 | 사흘 동안 순서 배우기, 정전과 잠든 아기, 까다로운 손님 순으로 어려워집니다 |
| ⭐ 별과 도감 | 목표 시간, 군더더기, 시도 횟수로 별 1~3개. 써 본 도구는 도감에 남습니다 |
| 🤖 Gemini 함수 호출 | 키가 있으면 자유로운 문장을 `use_tool` 함수 호출로 해석하고, 실패하면 기본 해석기로 돌아갑니다 |
| 🧑‍🍳 AI 손님 | 분위기를 적으면 Gemini가 새 주문을 만들고, 게임 규칙으로 풀 수 있는지 확인한 뒤 엽니다 |

## 플레이 방법

1. 주문서를 읽고 재료마다 필요한 과정을 확인합니다. 둘째 날부터는 과정의 순서가 섞여 있습니다.
2. 글로 지시하거나 재료와 도구 카드를 골라 도구를 줄 세웁니다. 순서는 ◀ 로 바꾸고 ✕ 로 뺍니다.
3. **요리 시작**을 누르면 도구가 차례로 일합니다. 사고가 나거나 주문과 다르면 참을성이 줄고, 네 번이면 손님이 떠납니다.

글 명령 예시: `마늘 껍질을 까서 다져. 버터랑 섞어.` / `Peel the potato, boil it, then mash it with the mortar`

## Gemini API 키 (선택)

[Google AI Studio](https://aistudio.google.com/apikey)에서 키를 만들어 앱의 **API 키** 창에 붙여 넣습니다. 키는 이 브라우저의 localStorage에만 저장되고 Google Gemini API로만 전송됩니다. 기본 모델은 `gemini-4-neon`이며 창에서 바꿀 수 있습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Kitchen_Commander.git
cd Kitchen_Commander
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조와 메타 정보
tools.js     도구 100개 데이터와 SVG 그림
logic.js     재료 상태 규칙, 주문 15건, 판정, 글 명령 해석기
app.js       화면, 실행 연출, 저장, Gemini 함수 호출과 주문 생성
core.js      공통: 언어, Gemini REST 호출, 키 대화상자, WebAudio 효과음
i18n.js      한국어/영어 문구
styles.css   화면 모양(데스크톱, 세로·가로 휴대폰)
```

## 라이선스

MIT

---

**Kitchen Commander** is a command puzzle: type or tap orders to line up 100 kitchen tools in the right sequence and serve 15 guests. Works without an API key; with one, Gemini reads free-form commands through function calling. Korean and English.
