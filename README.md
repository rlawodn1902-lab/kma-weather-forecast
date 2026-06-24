# 🌤 날씨 예보 영상 생성기

기상청 단기예보 API를 활용해 **지역별 날씨 예보를 MP4 영상으로 자동 생성**하는 웹 애플리케이션입니다.  
[Remotion](https://www.remotion.dev/)으로 서버사이드 렌더링하며, 밝고 깔끔한 방송형 디자인을 제공합니다.

![날씨 예보 미리보기](preview.gif)

---

## ✨ 주요 기능

- **지역 선택** — 서울, 부산, 대구 등 주요 12개 도시
- **실시간 기상 데이터** — 기상청 단기예보 API 연동
- **MP4 영상 생성** — Remotion 서버사이드 렌더링 (HD 1280×720 / FHD 1920×1080)
- **GIF 내보내기** — 640×360 미리보기 GIF 생성
- **웹페이지 미리보기** — 렌더링 결과를 페이지 내 즉시 재생
- **애니메이션 카드** — 날씨 카드 등장 + 기온 바 채우기 애니메이션

---

## 🚀 시작하기

### 필수 조건

- Node.js 18+
- 기상청 공공데이터포털 API 키 ([발급](https://www.data.go.kr/))

### 설치 및 실행

```bash
# 1. 의존성 설치
npm install

# 2. Remotion 의존성 설치
cd remotion && npm install && cd ..

# 3. 환경변수 설정 (.env 파일 생성)
echo WEATHER_API_KEY=여기에_API_키_입력 > .env
echo PORT=3000 >> .env

# 4. 서버 시작
npm start
```

브라우저에서 **http://localhost:3000** 접속

> 💡 첫 영상 생성 시 Remotion이 Chromium을 자동 다운로드합니다 (약 200MB, 최초 1회).

---

## 📖 사용법

1. 상단 드롭다운에서 **지역 선택**
2. 날씨 카드 확인 및 애니메이션 감상
3. 하단 **"영상으로 저장"** 섹션 펼치기
4. 해상도 선택 후 **"영상 생성하기"** 클릭
5. 30~60초 후 페이지 내 **비디오 플레이어**로 바로 확인
6. **MP4 저장** 또는 **GIF 저장** 버튼으로 다운로드

---

## 🛠 기술 스택

| 영역 | 기술 |
|------|------|
| **프론트엔드** | HTML/CSS/Vanilla JS |
| **백엔드** | Node.js + Express |
| **영상 렌더링** | [Remotion](https://www.remotion.dev/) (React 기반) |
| **날씨 API** | 기상청 단기예보 (`getVilageFcst`) |
| **좌표 변환** | Lambert Conformal Conic Projection |

---

## 📁 프로젝트 구조

```
weather/
├── server.js          # Express 서버 + API 프록시 + 렌더 엔드포인트
├── public/
│   ├── index.html     # 메인 UI
│   ├── style.css      # 스타일
│   └── app.js         # 프론트엔드 로직
├── remotion/
│   └── src/
│       ├── Root.tsx           # 컴포지션 등록
│       ├── WeatherForecast.tsx # 메인 컴포지션
│       ├── WeatherCard.tsx    # 날씨 카드 컴포넌트
│       ├── Background.tsx     # 하늘 배경 애니메이션
│       └── Icons.tsx          # 날씨 SVG 아이콘
└── preview.gif        # 미리보기 GIF
```

---

## 📄 라이선스

MIT
