"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { WeatherDay } from "@/lib/weather";
import { REGIONS } from "./KoreaLeafletMap";

// SSR 비활성화 (Leaflet은 브라우저 전용)
const KoreaLeafletMap = dynamic(() => import("./KoreaLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-blue-400 border-t-yellow-400 rounded-full animate-spin" />
    </div>
  ),
});

interface Props {
  days: WeatherDay[];
  animationKey: number;
}

export default function MapView({ days, animationKey }: Props) {
  const [selectedRegion, setSelectedRegion] = useState("korea");
  const today = days[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full flex flex-col gap-3"
    >
      {/* 헤더 바: 지역 선택 + 오늘 날씨 요약 */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        {/* MBC 스타일 지역 타이틀 */}
        <div className="flex items-center gap-3">
          <div className="bg-[#1A2B5E] border border-[#2A3F8A] px-3 py-1.5 rounded text-sm">
            <span className="text-blue-300 text-xs block">MBC WEATHER</span>
            <span className="text-white font-bold">
              {REGIONS.find((r) => r.id === selectedRegion)?.label ?? "전국"} 날씨
            </span>
          </div>
          {today && (
            <div className="text-sm text-blue-200">
              오늘 최고{" "}
              <span className="text-yellow-400 font-bold">{today.high}°</span>
              {" "}/ 최저{" "}
              <span className="text-sky-400 font-bold">{today.low}°</span>
            </div>
          )}
        </div>

        {/* 지역 선택 탭 */}
        <div className="flex gap-1 flex-wrap">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRegion(r.id)}
              className={`
                px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200
                ${selectedRegion === r.id
                  ? "bg-yellow-500 text-[#0D1B3E] font-bold"
                  : "bg-[#1A2B5E] text-blue-300 border border-[#2A3F8A] hover:text-white"
                }
              `}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 지도 컨테이너 */}
      <div
        className="relative rounded-xl overflow-hidden border border-[#2A3F8A]"
        style={{ height: "520px" }}
      >
        <KoreaLeafletMap
          days={days}
          selectedRegion={selectedRegion}
          animationKey={animationKey}
        />
      </div>

      {/* 하단 범례 */}
      <div className="flex items-center gap-4 text-xs text-blue-300 justify-end">
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-yellow-400 inline-block rounded" />
          최고기온
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-sky-400 inline-block rounded" />
          최저기온
        </span>
        <span className="opacity-50">© CartoDB · OpenStreetMap</span>
      </div>
    </motion.div>
  );
}
