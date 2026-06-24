"use client";

import { motion } from "framer-motion";
import WeatherIcon from "./WeatherIcon";
import { WeatherDay } from "@/lib/weather";

interface Props {
  day: WeatherDay;
  index: number;
  isActive: boolean;
  animationKey: number;
  globalTempRange: { min: number; max: number };
}

const SKY_LABEL: Record<string, string> = {
  sunny: "맑음",
  partlyCloudy: "구름조금",
  cloudy: "흐림",
  rainy: "비",
  snowy: "눈",
};

// 기온 숫자를 개별 자리로 분리해 digit pop-in 적용
function AnimatedTemp({
  value,
  colorClass,
  animationKey,
  baseDelay,
}: {
  value: number;
  colorClass: string;
  animationKey: number;
  baseDelay: number;
}) {
  const digits = String(Math.round(value)).split("");
  return (
    <span className={`flex items-start leading-none ${colorClass}`}>
      {digits.map((d, i) => (
        <span
          key={`${animationKey}-${i}`}
          className="animate-digit"
          style={{
            animationDelay: `${baseDelay + i * 60}ms`,
            fontSize: "inherit",
            fontWeight: "inherit",
          }}
        >
          {d}
        </span>
      ))}
      <span
        className="animate-digit text-lg font-light self-start mt-0.5"
        style={{ animationDelay: `${baseDelay + digits.length * 60}ms` }}
      >
        °
      </span>
    </span>
  );
}

export default function WeatherCard({
  day,
  index,
  isActive,
  animationKey,
  globalTempRange,
}: Props) {
  const { min, max } = globalTempRange;
  const range = max - min || 1;
  const lowPct  = ((day.low  - min) / range) * 100;
  const highPct = ((day.high - min) / range) * 100;
  const barLeft  = `${lowPct}%`;
  const barWidth = `${highPct - lowPct}%`;

  // 스프링 카드 입장 (blur + translateY)
  const cardDelay = index * 0.08;

  return (
    <motion.div
      key={animationKey}
      initial={{ opacity: 0, y: 36, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        type: "spring",
        duration: 0.55,
        bounce: 0.12,
        delay: cardDelay,
      }}
      // 호버 리프트 (스프링)
      whileHover={{
        y: -6,
        scale: 1.03,
        transition: { type: "spring", stiffness: 400, damping: 25 },
      }}
      className={`
        relative flex flex-col items-center cursor-default
        bg-[#1A2B5E] border border-[#2A3F8A]
        rounded-xl px-3 py-4 min-w-[100px] flex-1
        transition-shadow duration-300
        ${isActive
          ? "ring-2 ring-yellow-400 shadow-[0_0_24px_rgba(245,197,24,0.45)]"
          : "shadow-[0_2px_16px_rgba(0,0,0,0.3)]"
        }
      `}
    >
      {/* 날짜 */}
      <div className="text-xs text-blue-300 mb-1">{day.date}</div>

      {/* 요일 */}
      <motion.div
        key={`label-${animationKey}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: cardDelay + 0.1, duration: 0.3 }}
        className="text-xl font-bold text-white mb-3"
      >
        {day.dayLabel}
      </motion.div>

      {/* 날씨 아이콘 (blur swap) */}
      <WeatherIcon sky={day.sky} size={72} animationKey={animationKey} className="mb-2" />

      {/* 날씨 상태 */}
      <div className="text-sm text-blue-200 mb-4">{SKY_LABEL[day.sky]}</div>

      {/* 기온 숫자 (number pop-in) */}
      <div className="flex items-center gap-1 mb-4">
        <AnimatedTemp
          value={day.high}
          colorClass="text-3xl font-bold text-[#F5C518]"
          animationKey={animationKey}
          baseDelay={(cardDelay + 0.25) * 1000}
        />
        <span className="text-[#555] text-xl mx-1 self-center">/</span>
        <AnimatedTemp
          value={day.low}
          colorClass="text-2xl font-bold text-[#4FC3F7]"
          animationKey={animationKey}
          baseDelay={(cardDelay + 0.35) * 1000}
        />
      </div>

      {/* 기온 막대 — spring fill */}
      <div className="w-full relative h-1.5 bg-[#0D1B3E] rounded-full overflow-hidden">
        <motion.div
          key={`bar-${animationKey}`}
          className="absolute h-full rounded-full bg-gradient-to-r from-[#4FC3F7] to-[#F5C518]"
          initial={{ width: 0, left: barLeft }}
          animate={{ width: barWidth, left: barLeft }}
          transition={{
            type: "spring",
            duration: 0.9,
            bounce: 0.05,
            delay: cardDelay + 0.4,
          }}
        />
      </div>
    </motion.div>
  );
}
