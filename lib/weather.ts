export type SkyType = "sunny" | "partlyCloudy" | "cloudy" | "rainy" | "snowy";

export interface WeatherDay {
  date: string;      // "6/24"
  dayLabel: string;  // "오늘" | "내일" | "월" | ...
  sky: SkyType;
  high: number;
  low: number;
}

// SKY 코드 + PTY 코드 → SkyType
function toSkyType(sky: number, pty: number): SkyType {
  if (pty === 1 || pty === 4) return "rainy";
  if (pty === 2 || pty === 3) return "snowy";
  if (sky === 1) return "sunny";
  if (sky === 3) return "partlyCloudy";
  return "cloudy";
}

// base_date / base_time 계산 (단기예보 발표: 0200,0500,0800,1100,1400,1700,2000,2300)
function getBaseDateTime(): { baseDate: string; baseTime: string } {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const h = kst.getUTCHours();
  const m = kst.getUTCMinutes();
  const totalMin = h * 60 + m;

  const slots = [
    { min: 2 * 60 + 10, time: "0200" },
    { min: 5 * 60 + 10, time: "0500" },
    { min: 8 * 60 + 10, time: "0800" },
    { min: 11 * 60 + 10, time: "1100" },
    { min: 14 * 60 + 10, time: "1400" },
    { min: 17 * 60 + 10, time: "1700" },
    { min: 20 * 60 + 10, time: "2000" },
    { min: 23 * 60 + 10, time: "2300" },
  ];

  let baseTime = "2300";
  let dateOffset = 0;

  for (let i = slots.length - 1; i >= 0; i--) {
    if (totalMin >= slots[i].min) {
      baseTime = slots[i].time;
      break;
    }
    if (i === 0) {
      // 자정~02:10 사이 → 전날 23시 발표 사용
      baseTime = "2300";
      dateOffset = -1;
    }
  }

  const base = new Date(kst);
  base.setUTCDate(base.getUTCDate() + dateOffset);
  const yyyy = base.getUTCFullYear();
  const mm = String(base.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(base.getUTCDate()).padStart(2, "0");

  return { baseDate: `${yyyy}${mm}${dd}`, baseTime };
}

export async function fetchWeather(lat: number, lng: number): Promise<WeatherDay[]> {
  const res = await fetch(
    `/api/weather?lat=${lat}&lng=${lng}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("API 오류");
  return res.json();
}

// 서버 사이드: 기상청 API 직접 호출 후 집계
export async function fetchWeatherServer(
  nx: number,
  ny: number
): Promise<WeatherDay[]> {
  const apiKey = process.env.WEATHER_API_KEY!;
  const { baseDate, baseTime } = getBaseDateTime();

  const url = new URL(
    "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst"
  );
  url.searchParams.set("serviceKey", apiKey);
  url.searchParams.set("numOfRows", "1000");
  url.searchParams.set("pageNo", "1");
  url.searchParams.set("dataType", "JSON");
  url.searchParams.set("base_date", baseDate);
  url.searchParams.set("base_time", baseTime);
  url.searchParams.set("nx", String(nx));
  url.searchParams.set("ny", String(ny));

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error(`기상청 API 응답 오류: ${res.status}`);

  const json = await res.json();
  const items: Array<{ category: string; fcstDate: string; fcstValue: string }> =
    json?.response?.body?.items?.item ?? [];

  if (!items.length) throw new Error("데이터 없음");

  // 날짜별 집계
  type DayAcc = {
    tmxList: number[];
    tmnList: number[];
    skyList: number[];
    ptyList: number[];
  };

  const byDate: Record<string, DayAcc> = {};

  for (const item of items) {
    const d = item.fcstDate;
    if (!byDate[d]) byDate[d] = { tmxList: [], tmnList: [], skyList: [], ptyList: [] };
    const v = parseFloat(item.fcstValue);
    if (item.category === "TMX") byDate[d].tmxList.push(v);
    else if (item.category === "TMN") byDate[d].tmnList.push(v);
    else if (item.category === "SKY") byDate[d].skyList.push(v);
    else if (item.category === "PTY") byDate[d].ptyList.push(v);
  }

  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const result: WeatherDay[] = [];
  const todayStr = baseDate;

  const sortedDates = Object.keys(byDate).sort();

  for (let i = 0; i < sortedDates.length && result.length < 6; i++) {
    const d = sortedDates[i];
    const acc = byDate[d];

    const high =
      acc.tmxList.length > 0
        ? Math.max(...acc.tmxList)
        : acc.skyList.length > 0
        ? Math.round(acc.skyList.reduce((a, b) => a + b) / acc.skyList.length)
        : 25;

    const low =
      acc.tmnList.length > 0
        ? Math.min(...acc.tmnList)
        : high - 8;

    const skyMode = acc.skyList.length
      ? Math.round(acc.skyList.reduce((a, b) => a + b) / acc.skyList.length)
      : 1;
    const ptyMode = acc.ptyList.some((v) => v > 0)
      ? acc.ptyList.find((v) => v > 0) ?? 0
      : 0;

    const sky = toSkyType(skyMode, ptyMode);

    const yr = parseInt(d.slice(0, 4));
    const mo = parseInt(d.slice(4, 6)) - 1;
    const dy = parseInt(d.slice(6, 8));
    const dt = new Date(yr, mo, dy);
    const diffDays = Math.round((dt.getTime() - new Date(parseInt(todayStr.slice(0,4)), parseInt(todayStr.slice(4,6))-1, parseInt(todayStr.slice(6,8))).getTime()) / 86400000);

    const dayLabel =
      diffDays === 0 ? "오늘" : diffDays === 1 ? "내일" : days[dt.getDay()];
    const dateStr = `${mo + 1}/${dy}`;

    result.push({ date: dateStr, dayLabel, sky, high: Math.round(high), low: Math.round(low) });
  }

  return result;
}
