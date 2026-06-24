import { WeatherDay } from "./weather";

export const SAMPLE_DATA: WeatherDay[] = [
  { date: "", dayLabel: "오늘", sky: "sunny",       high: 28, low: 18 },
  { date: "", dayLabel: "내일", sky: "partlyCloudy", high: 26, low: 17 },
  { date: "", dayLabel: "수",   sky: "rainy",        high: 23, low: 16 },
  { date: "", dayLabel: "목",   sky: "cloudy",       high: 22, low: 15 },
  { date: "", dayLabel: "금",   sky: "sunny",        high: 27, low: 16 },
  { date: "", dayLabel: "토",   sky: "partlyCloudy", high: 25, low: 17 },
];

// 실제 날짜로 dayLabel 채우기
export function fillSampleDates(data: WeatherDay[]): WeatherDay[] {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const today = new Date();
  return data.map((d, i) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + i);
    const label =
      i === 0 ? "오늘" : i === 1 ? "내일" : days[dt.getDay()];
    const dateStr = `${dt.getMonth() + 1}/${dt.getDate()}`;
    return { ...d, date: dateStr, dayLabel: label };
  });
}
