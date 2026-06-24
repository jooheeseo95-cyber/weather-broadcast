"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SkyType } from "@/lib/weather";

interface Props {
  sky: SkyType;
  size?: number;
  className?: string;
  animationKey?: number;
}

export default function WeatherIcon({ sky, size = 80, className = "", animationKey }: Props) {
  return (
    <div
      className={`relative inline-grid place-items-center ${className}`}
      style={{ width: size, height: size }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${sky}-${animationKey ?? 0}`}
          initial={{ opacity: 0, scale: 0.75, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.85, filter: "blur(6px)" }}
          transition={{ type: "spring", duration: 0.3, bounce: 0 }}
          style={{ gridArea: "1/1" }}
        >
          <IconShape sky={sky} size={size} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function IconShape({ sky, size }: { sky: SkyType; size: number }) {
  const stroke = "white";
  const sw = size / 12;

  switch (sky) {
    case "sunny":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="22" stroke={stroke} strokeWidth={sw} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={50 + 32 * Math.cos(rad)} y1={50 + 32 * Math.sin(rad)}
                x2={50 + 44 * Math.cos(rad)} y2={50 + 44 * Math.sin(rad)}
                stroke={stroke} strokeWidth={sw} strokeLinecap="round"
              />
            );
          })}
        </svg>
      );

    case "partlyCloudy":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
          <circle cx="35" cy="38" r="14" stroke={stroke} strokeWidth={sw * 0.8} />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={35 + 20 * Math.cos(rad)} y1={38 + 20 * Math.sin(rad)}
                x2={35 + 28 * Math.cos(rad)} y2={38 + 28 * Math.sin(rad)}
                stroke={stroke} strokeWidth={sw * 0.8} strokeLinecap="round"
              />
            );
          })}
          <path
            d="M20 72 Q20 58 33 58 Q35 50 45 50 Q58 50 60 60 Q70 60 70 70 Q70 80 58 80 L28 80 Q20 80 20 72 Z"
            stroke={stroke} strokeWidth={sw} strokeLinejoin="round"
          />
        </svg>
      );

    case "cloudy":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
          <path
            d="M15 65 Q15 53 26 53 Q28 44 38 44 Q51 44 53 55 Q64 55 64 65 Q64 75 51 75 L24 75 Q15 75 15 65 Z"
            stroke={stroke} strokeWidth={sw * 0.8} strokeLinejoin="round" strokeOpacity="0.45"
          />
          <path
            d="M24 76 Q24 63 37 63 Q39 53 51 53 Q66 53 68 65 Q80 65 80 76 Q80 88 65 88 L34 88 Q24 88 24 76 Z"
            stroke={stroke} strokeWidth={sw} strokeLinejoin="round"
          />
        </svg>
      );

    case "rainy":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
          <path
            d="M18 58 Q18 46 30 46 Q32 37 43 37 Q57 37 59 49 Q70 49 70 58 Q70 68 58 68 L26 68 Q18 68 18 58 Z"
            stroke={stroke} strokeWidth={sw} strokeLinejoin="round"
          />
          {[28, 44, 60].map((x, i) => (
            <line key={i} x1={x} y1={76} x2={x - 6} y2={90}
              stroke={stroke} strokeWidth={sw * 0.9} strokeLinecap="round" />
          ))}
        </svg>
      );

    case "snowy":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
          <path
            d="M18 56 Q18 44 30 44 Q32 35 43 35 Q57 35 59 47 Q70 47 70 56 Q70 66 58 66 L26 66 Q18 66 18 56 Z"
            stroke={stroke} strokeWidth={sw} strokeLinejoin="round"
          />
          {[28, 44, 60].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={82} r={4} stroke={stroke} strokeWidth={sw * 0.8} />
              <line x1={x} y1={75} x2={x} y2={89} stroke={stroke} strokeWidth={sw * 0.5} strokeLinecap="round" />
              <line x1={x - 6} y1={78} x2={x + 6} y2={86} stroke={stroke} strokeWidth={sw * 0.5} strokeLinecap="round" />
              <line x1={x + 6} y1={78} x2={x - 6} y2={86} stroke={stroke} strokeWidth={sw * 0.5} strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );

    default:
      return null;
  }
}
