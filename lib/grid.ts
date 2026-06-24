// 기상청 격자 좌표 변환 (람베르트 정형 원추 투영)
// 기상청 공식 가이드 수식 그대로 구현

const RE = 6371.00877; // 지구 반경 (km)
const GRID = 5.0;      // 격자 간격 (km)
const SLAT1 = 30.0;    // 투영 위도1 (degree)
const SLAT2 = 60.0;    // 투영 위도2 (degree)
const OLON = 126.0;    // 기준점 경도 (degree)
const OLAT = 38.0;     // 기준점 위도 (degree)
const XO = 43;         // 기준점 X좌표 (격자)
const YO = 136;        // 기준점 Y좌표 (격자)

const DEGRAD = Math.PI / 180.0;

const re = RE / GRID;
const slat1 = SLAT1 * DEGRAD;
const slat2 = SLAT2 * DEGRAD;
const olon = OLON * DEGRAD;
const olat = OLAT * DEGRAD;

const sn =
  Math.tan(Math.PI * 0.25 + slat2 * 0.5) /
  Math.tan(Math.PI * 0.25 + slat1 * 0.5);
const snLog = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);

const sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
const sfPow = (Math.pow(sf, snLog) * Math.cos(slat1)) / snLog;

const ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
const roPow = (re * sfPow) / Math.pow(ro, snLog);

export interface GridXY {
  nx: number;
  ny: number;
}

export function latLngToGrid(lat: number, lng: number): GridXY {
  const ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  const raPow = (re * sfPow) / Math.pow(ra, snLog);

  let theta = lng * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= snLog;

  const nx = Math.floor(raPow * Math.sin(theta) + XO + 0.5);
  const ny = Math.floor(roPow - raPow * Math.cos(theta) + YO + 0.5);

  return { nx, ny };
}

// 주요 도시 좌표 (위경도 → 격자)
export const CITIES: Array<{
  name: string;
  lat: number;
  lng: number;
  nx: number;
  ny: number;
  // 지도상 위치 (%)
  mapX: number;
  mapY: number;
}> = [
  { name: "서울",  lat: 37.5665, lng: 126.9780, nx: 60, ny: 127, mapX: 37, mapY: 22 },
  { name: "인천",  lat: 37.4563, lng: 126.7052, nx: 55, ny: 124, mapX: 32, mapY: 24 },
  { name: "수원",  lat: 37.2636, lng: 127.0286, nx: 60, ny: 121, mapX: 38, mapY: 27 },
  { name: "춘천",  lat: 37.8813, lng: 127.7298, nx: 73, ny: 134, mapX: 49, mapY: 17 },
  { name: "강릉",  lat: 37.7519, lng: 128.8761, nx: 92, ny: 131, mapX: 64, mapY: 19 },
  { name: "청주",  lat: 36.6424, lng: 127.4890, nx: 69, ny: 106, mapX: 44, mapY: 34 },
  { name: "대전",  lat: 36.3504, lng: 127.3845, nx: 67, ny: 100, mapX: 43, mapY: 38 },
  { name: "전주",  lat: 35.8242, lng: 127.1480, nx: 63, ny: 89,  mapX: 39, mapY: 44 },
  { name: "광주",  lat: 35.1595, lng: 126.8526, nx: 58, ny: 74,  mapX: 34, mapY: 53 },
  { name: "목포",  lat: 34.8118, lng: 126.3922, nx: 50, ny: 67,  mapX: 27, mapY: 58 },
  { name: "대구",  lat: 35.8714, lng: 128.6014, nx: 89, ny: 90,  mapX: 59, mapY: 42 },
  { name: "부산",  lat: 35.1796, lng: 129.0756, nx: 98, ny: 76,  mapX: 67, mapY: 54 },
  { name: "울산",  lat: 35.5384, lng: 129.3114, nx: 102,ny: 84,  mapX: 71, mapY: 48 },
  { name: "제주",  lat: 33.4996, lng: 126.5312, nx: 52, ny: 38,  mapX: 35, mapY: 78 },
];
