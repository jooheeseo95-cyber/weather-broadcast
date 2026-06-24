import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  AbsoluteFill,
  Sequence,
} from "remotion";
import { WeatherVideoIcon } from "./WeatherVideoIcon";

type SkyType = "sunny" | "partlyCloudy" | "cloudy" | "rainy" | "snowy";

export interface WeatherDay {
  date: string;
  dayLabel: string;
  sky: SkyType;
  high: number;
  low: number;
}

export interface WeatherVideoProps extends Record<string, unknown> {
  days: WeatherDay[];
  location?: string;
}

const SKY_LABEL: Record<string, string> = {
  sunny: "맑음",
  partlyCloudy: "구름조금",
  cloudy: "흐림",
  rainy: "비",
  snowy: "눈",
};

// 단일 날씨 카드
function VideoCard({
  day,
  index,
  totalCards,
  globalMin,
  globalMax,
}: {
  day: WeatherDay;
  index: number;
  totalCards: number;
  globalMin: number;
  globalMax: number;
}) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const cardDelay = index * 6; // 프레임 단위 stagger

  // 카드 입장 스프링
  const cardSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
    delay: cardDelay,
  });

  // 기온 막대 스프링 (카드보다 늦게 시작)
  const barSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100 },
    delay: cardDelay + 12,
  });

  const opacity = cardSpring;
  const translateY = interpolate(cardSpring, [0, 1], [40, 0]);
  const blur = interpolate(cardSpring, [0, 1], [8, 0]);

  const range = globalMax - globalMin || 1;
  const lowPct  = ((day.low  - globalMin) / range) * 100;
  const highPct = ((day.high - globalMin) / range) * 100;
  const barLeftPct  = lowPct;
  const barWidthPct = (highPct - lowPct) * barSpring;

  const cardW = (width * 0.88) / totalCards;
  const iconSize = Math.min(Math.round(cardW * 0.55), 68);

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        filter: `blur(${blur}px)`,
        background: "linear-gradient(160deg, #1e3a8a 0%, #162554 100%)",
        border: "1.5px solid #2A3F8A",
        borderRadius: 14,
        padding: "18px 10px 14px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        flex: 1,
        margin: "0 4px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      {/* 날짜 */}
      <div style={{ color: "#93c5fd", fontSize: 13, marginBottom: 4 }}>{day.date}</div>

      {/* 요일 */}
      <div style={{ color: "white", fontSize: 22, fontWeight: 800, marginBottom: 12 }}>
        {day.dayLabel}
      </div>

      {/* 날씨 아이콘 */}
      <div style={{ marginBottom: 10 }}>
        <WeatherVideoIcon sky={day.sky} size={iconSize} />
      </div>

      {/* 날씨 상태 */}
      <div style={{ color: "#93c5fd", fontSize: 13, marginBottom: 14 }}>
        {SKY_LABEL[day.sky]}
      </div>

      {/* 기온 */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 14 }}>
        <span style={{ color: "#fbbf24", fontSize: 30, fontWeight: 900 }}>{day.high}</span>
        <span style={{ color: "#fbbf24", fontSize: 18, fontWeight: 400 }}>°</span>
        <span style={{ color: "#555", fontSize: 20, margin: "0 2px" }}>/</span>
        <span style={{ color: "#7dd3fc", fontSize: 24, fontWeight: 800 }}>{day.low}</span>
        <span style={{ color: "#7dd3fc", fontSize: 16, fontWeight: 400 }}>°</span>
      </div>

      {/* 기온 막대 */}
      <div style={{ width: "100%", position: "relative", height: 6, background: "#0D1B3E", borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          position: "absolute",
          height: "100%",
          left: `${barLeftPct}%`,
          width: `${barWidthPct}%`,
          background: "linear-gradient(to right, #7dd3fc, #fbbf24)",
          borderRadius: 3,
        }} />
      </div>
    </div>
  );
}

// 메인 영상 컴포지션
export function WeatherVideo({ days, location = "서울" }: WeatherVideoProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const allHighs = days.map((d) => d.high);
  const allLows  = days.map((d) => d.low);
  const globalMin = Math.min(...allLows);
  const globalMax = Math.max(...allHighs);

  // 헤더 등장
  const headerSpring = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const headerOpacity = headerSpring;
  const headerY = interpolate(headerSpring, [0, 1], [-20, 0]);

  // 하단 정보 등장 (나중에)
  const footerDelay = days.length * 6 + 20;
  const footerSpring = spring({ frame, fps, config: { damping: 16, stiffness: 120 }, delay: footerDelay });

  const today = days[0];

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0a1628 0%, #0D1B3E 50%, #0a1628 100%)",
        fontFamily: "'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif",
        display: "flex",
        flexDirection: "column",
        padding: "32px 40px",
      }}
    >
      {/* 헤더 */}
      <div
        style={{
          opacity: headerOpacity,
          transform: `translateY(${headerY}px)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* MBC 스타일 로고 */}
          <div style={{
            background: "#1A2B5E",
            border: "1.5px solid #2A3F8A",
            borderRadius: 8,
            padding: "6px 14px",
          }}>
            <div style={{ color: "#93c5fd", fontSize: 10, letterSpacing: 1 }}>WEATHER</div>
            <div style={{ color: "white", fontSize: 15, fontWeight: 800 }}>주간날씨</div>
          </div>
          <div>
            <div style={{ color: "white", fontSize: 22, fontWeight: 700 }}>{location} 주간 날씨</div>
            <div style={{ color: "#93c5fd", fontSize: 13 }}>
              오늘 {today?.dayLabel} · 최고 {today?.high}° / 최저 {today?.low}°
            </div>
          </div>
        </div>

        {/* 날씨 요약 배지 */}
        <div style={{
          background: "rgba(26,43,94,0.7)",
          border: "1px solid #2A3F8A",
          borderRadius: 10,
          padding: "8px 18px",
          textAlign: "center",
        }}>
          <div style={{ color: "#fbbf24", fontSize: 26, fontWeight: 900 }}>{today?.high}°</div>
          <div style={{ color: "#7dd3fc", fontSize: 18, fontWeight: 700 }}>{today?.low}°</div>
        </div>
      </div>

      {/* 카드 열 */}
      <div style={{ display: "flex", flex: 1, alignItems: "stretch" }}>
        {days.map((day, i) => (
          <VideoCard
            key={i}
            day={day}
            index={i}
            totalCards={days.length}
            globalMin={globalMin}
            globalMax={globalMax}
          />
        ))}
      </div>

      {/* 하단 정보 */}
      <div style={{
        opacity: footerSpring,
        marginTop: 20,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <div style={{ color: "#475569", fontSize: 11 }}>
          기상청 단기예보 · {location}
        </div>
        <div style={{ color: "#475569", fontSize: 11 }}>
          {new Date().getFullYear()}. {new Date().getMonth() + 1}. {new Date().getDate()}
        </div>
      </div>
    </AbsoluteFill>
  );
}
