# 🌤 날씨 방송 카드 — Weather Broadcast

> 기상청 단기예보 API 기반의 MBC 뉴스 날씨 스타일 1페이지 웹앱

![Weather Broadcast Preview](out/weather-preview.gif)

---

## ✨ 기능

| 기능 | 설명 |
|------|------|
| **주간 카드 뷰** | MBC 방송 스타일 다크 네이비 요일 카드, spring 애니메이션 |
| **실제 지도 뷰** | Leaflet + OpenStreetMap, 전국/수도권/대구·경북 등 지역 전환 |
| **남성 아나운서 TTS** | Web Speech API 낭독, 카드 등장과 순차 동기화 |
| **Remotion 영상 제작** | 브라우저 내 미리보기 + MP4/GIF 내보내기 |
| **기상청 API 연동** | 단기예보 실시간 데이터, API 실패 시 샘플 데이터 폴백 |

---

## 🎬 미리보기

앱 실행 후 다음 두 가지 뷰를 전환할 수 있습니다:

- **주간 카드**: 오늘부터 최대 6일 날씨 카드 (spring 등장 + 기온 막대)
- **지도**: 전국/지역 실제 지도 + 도시별 최고·최저 기온 오버레이

---

## 🚀 시작하기

### 1. 설치

```bash
cd weather-app
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 기상청 API 인증키를 입력합니다:

```env
WEATHER_API_KEY=여기에_기상청_인증키_입력
```

> 기상청 API 키 발급: [공공데이터포털](https://www.data.go.kr) → 기상청_단기예보 조회서비스 신청

### 3. 개발 서버 실행

```bash
npm run dev
# http://localhost:3000
```

### 4. Remotion Studio (영상 편집)

```bash
npm run remotion:studio
# http://localhost:3002
```

### 5. GIF / MP4 렌더링

```bash
# HD MP4
npm run remotion:render

# FHD MP4  
npm run remotion:render:fhd

# GIF (미리보기용)
npx remotion render remotion/index.ts WeatherVideo out/preview.gif --codec=gif --frames=0-89
```

---

## 🏗 프로젝트 구조

```
weather-app/
├── app/
│   ├── page.tsx              # 메인 페이지
│   ├── api/
│   │   ├── weather/          # 기상청 API 프록시
│   │   └── render/           # Remotion 서버 렌더링
├── components/
│   ├── WeeklyView.tsx        # 주간 카드 뷰
│   ├── MapView.tsx           # 지도 뷰 (Leaflet)
│   ├── KoreaLeafletMap.tsx   # 지역별 Leaflet 지도
│   ├── WeatherCard.tsx       # 요일 카드 (spring 애니메이션)
│   ├── WeatherIcon.tsx       # SVG 날씨 아이콘 5종
│   ├── VoiceButton.tsx       # TTS 낭독 버튼
│   ├── ExportButton.tsx      # WebCodecs MP4 내보내기
│   └── RemotionPreview.tsx   # Remotion 영상 미리보기
├── lib/
│   ├── grid.ts               # 위경도 → 기상청 격자 변환
│   ├── weather.ts            # API 호출 및 일별 집계
│   ├── tts.ts                # Web Speech API TTS
│   └── sample-data.ts        # 폴백 예시 데이터
├── remotion/
│   ├── index.ts              # Remotion 진입점
│   ├── Root.tsx              # 컴포지션 등록
│   ├── WeatherVideo.tsx      # 영상 컴포지션
│   └── WeatherVideoIcon.tsx  # 영상용 SVG 아이콘
└── out/
    └── weather-preview.gif   # 미리보기 GIF
```

---

## 🛠 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router) + TypeScript |
| 스타일 | Tailwind CSS v4 |
| 애니메이션 | Framer Motion (spring physics) |
| 지도 | Leaflet + CartoDB 타일 |
| 영상 제작 | Remotion 4 |
| TTS | Web Speech API (`SpeechSynthesis`) |
| 날씨 데이터 | 기상청 단기예보 API (`getVilageFcst`) |

---

## 📡 API 정보

- **엔드포인트**: `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst`
- **발표 시각**: 매일 02·05·08·11·14·17·20·23시 발표 (3시간 단위, 자동 계산)
- **격자 변환**: 기상청 람베르트 정형 원추 투영 공식 적용 (`lib/grid.ts`)
- **기본 위치**: 서울 (37.5665°N, 126.9780°E → nx=60, ny=127)

---

## 📄 라이선스

MIT License  
날씨 데이터 © 기상청 | 지도 타일 © CartoDB, OpenStreetMap contributors
