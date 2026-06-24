import React from "react";
import { Composition } from "remotion";
import { WeatherVideo, WeatherVideoProps } from "./WeatherVideo";

const DEFAULT_DAYS: WeatherVideoProps["days"] = [
  { date: "6/24", dayLabel: "오늘", sky: "sunny",        high: 28, low: 18 },
  { date: "6/25", dayLabel: "내일", sky: "partlyCloudy", high: 26, low: 17 },
  { date: "6/26", dayLabel: "수",   sky: "rainy",        high: 23, low: 16 },
  { date: "6/27", dayLabel: "목",   sky: "cloudy",       high: 22, low: 15 },
  { date: "6/28", dayLabel: "금",   sky: "sunny",        high: 27, low: 16 },
  { date: "6/29", dayLabel: "토",   sky: "partlyCloudy", high: 25, low: 17 },
];

export function RemotionRoot() {
  return (
    <>
      {/* HD 16:9 */}
      <Composition
        id="WeatherVideo"
        component={WeatherVideo}
        durationInFrames={180}   // 6초 × 30fps
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          days: DEFAULT_DAYS,
          location: "서울",
        }}
      />
      {/* FHD 16:9 */}
      <Composition
        id="WeatherVideoFHD"
        component={WeatherVideo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          days: DEFAULT_DAYS,
          location: "서울",
        }}
      />
    </>
  );
}
