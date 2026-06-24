"use client";

import WeatherCard from "./WeatherCard";
import { WeatherDay } from "@/lib/weather";

interface Props {
  days: WeatherDay[];
  activeDayIndex: number;
  animationKey: number;
}

export default function WeeklyView({ days, activeDayIndex, animationKey }: Props) {
  const allHighs = days.map((d) => d.high);
  const allLows  = days.map((d) => d.low);
  const globalTempRange = {
    min: Math.min(...allLows),
    max: Math.max(...allHighs),
  };

  return (
    <div className="flex gap-3 w-full justify-center flex-wrap sm:flex-nowrap">
      {days.map((day, i) => (
        <WeatherCard
          key={i}
          day={day}
          index={i}
          isActive={activeDayIndex === i}
          animationKey={animationKey}
          globalTempRange={globalTempRange}
        />
      ))}
    </div>
  );
}
