"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef } from "react";
import { WeatherDay } from "@/lib/weather";

const ALL_CITIES = [
  { name: "서울",  lat: 37.5665, lng: 126.9780 },
  { name: "인천",  lat: 37.4563, lng: 126.7052 },
  { name: "수원",  lat: 37.2636, lng: 127.0286 },
  { name: "춘천",  lat: 37.8813, lng: 127.7298 },
  { name: "강릉",  lat: 37.7519, lng: 128.8761 },
  { name: "청주",  lat: 36.6424, lng: 127.4890 },
  { name: "대전",  lat: 36.3504, lng: 127.3845 },
  { name: "전주",  lat: 35.8242, lng: 127.1480 },
  { name: "광주",  lat: 35.1595, lng: 126.8526 },
  { name: "목포",  lat: 34.8118, lng: 126.3922 },
  { name: "대구",  lat: 35.8714, lng: 128.6014 },
  { name: "부산",  lat: 35.1796, lng: 129.0756 },
  { name: "울산",  lat: 35.5384, lng: 129.3114 },
  { name: "제주",  lat: 33.4996, lng: 126.5312 },
  { name: "구미",  lat: 36.1195, lng: 128.3446 },
  { name: "칠곡",  lat: 35.9947, lng: 128.4016 },
  { name: "영천",  lat: 35.9731, lng: 128.9380 },
  { name: "성주",  lat: 35.9194, lng: 128.2832 },
  { name: "고령",  lat: 35.7261, lng: 128.2628 },
  { name: "경산",  lat: 35.8248, lng: 128.7417 },
  { name: "청도",  lat: 35.6474, lng: 128.7340 },
  { name: "김천",  lat: 36.1393, lng: 128.1135 },
  { name: "포항",  lat: 36.0190, lng: 129.3434 },
  { name: "경주",  lat: 35.8562, lng: 129.2247 },
  { name: "안동",  lat: 36.5684, lng: 128.7294 },
];

export const REGIONS = [
  { id: "korea",       label: "전국",     center: [36.5, 127.8] as [number, number], zoom: 7  },
  { id: "gyeonggi",   label: "수도권",    center: [37.5, 126.9] as [number, number], zoom: 9  },
  { id: "gyeongbuk",  label: "대구·경북", center: [36.0, 128.6] as [number, number], zoom: 9  },
  { id: "jeolla",     label: "전라",      center: [35.3, 127.0] as [number, number], zoom: 9  },
  { id: "chungcheong",label: "충청",      center: [36.5, 127.4] as [number, number], zoom: 9  },
  { id: "gangwon",    label: "강원",      center: [37.8, 128.2] as [number, number], zoom: 9  },
];

const REGION_BOUNDS: Record<string, { s: number; n: number; w: number; e: number }> = {
  gyeonggi:    { s: 36.9, n: 38.3, w: 126.2, e: 127.9 },
  gyeongbuk:   { s: 35.5, n: 37.0, w: 127.8, e: 129.5 },
  jeolla:      { s: 34.3, n: 36.0, w: 126.0, e: 127.9 },
  chungcheong: { s: 35.9, n: 37.2, w: 126.4, e: 128.2 },
  gangwon:     { s: 37.1, n: 38.6, w: 127.0, e: 129.4 },
};

function cityTemp(name: string, base: number): number {
  const seed = (name.charCodeAt(0) + name.charCodeAt(1 % name.length)) % 7;
  return base - 3 + seed;
}

function markerHtml(name: string, high: number, low: number): string {
  return `<div style="
    background:linear-gradient(160deg,#1e3a8a 0%,#162554 100%);
    border:1.5px solid #3b5fc0;border-radius:8px;
    padding:5px 8px;min-width:52px;text-align:center;
    box-shadow:0 4px 20px rgba(0,0,0,0.65);
    font-family:'Apple SD Gothic Neo','Noto Sans KR',sans-serif;
    cursor:default;user-select:none;">
    <div style="color:#c7d8ff;font-size:11px;font-weight:700;white-space:nowrap;margin-bottom:1px">${name}</div>
    <div style="color:#7dd3fc;font-size:13px;font-weight:800;line-height:1.2">${low}°</div>
    <div style="color:#fbbf24;font-size:15px;font-weight:900;line-height:1.2">${high}°</div>
  </div>`;
}

interface Props {
  days: WeatherDay[];
  selectedRegion: string;
  animationKey: number;
}

export default function KoreaLeafletMap({ days, selectedRegion, animationKey }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<any>(null);
  const markersRef   = useRef<any[]>([]);
  const initDone     = useRef(false);

  // ① 지도 초기화 (한 번만)
  useEffect(() => {
    if (initDone.current || !containerRef.current) return;
    initDone.current = true;

    const region = REGIONS.find((r) => r.id === selectedRegion) ?? REGIONS[0];

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (!containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: region.center,
        zoom: region.zoom,
        zoomControl: true,
        attributionControl: false,
        scrollWheelZoom: true,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        { subdomains: "abcd", maxZoom: 15, className: "map-tiles-blue" }
      ).addTo(map);

      mapRef.current = map;
    })();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        initDone.current = false;
      }
    };
    // 의도적으로 deps 비워 한 번만 실행
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ② 지역 변경 → flyTo
  useEffect(() => {
    if (!mapRef.current) return;
    const region = REGIONS.find((r) => r.id === selectedRegion) ?? REGIONS[0];
    mapRef.current.flyTo(region.center, region.zoom, { animate: true, duration: 0.8 });
  }, [selectedRegion]);

  // ③ 마커 갱신 (days / 지역 / 애니메이션키 변경 시)
  useEffect(() => {
    if (!days[0]) return;

    const today = days[0];

    // 지도가 아직 준비 안 됐으면 잠시 대기
    const tryAddMarkers = async () => {
      const L = (await import("leaflet")).default;

      if (!mapRef.current) return;

      // 기존 마커 제거
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const bounds = REGION_BOUNDS[selectedRegion];
      const citiesToShow =
        selectedRegion === "korea"
          ? ALL_CITIES.slice(0, 14)
          : ALL_CITIES.filter(
              (c) =>
                !bounds ||
                (c.lat >= bounds.s && c.lat <= bounds.n && c.lng >= bounds.w && c.lng <= bounds.e)
            );

      citiesToShow.forEach((city, i) => {
        const high = cityTemp(city.name, today.high);
        const low  = cityTemp(city.name, today.low);

        const icon = L.divIcon({
          html: markerHtml(city.name, high, low),
          className: "",
          iconAnchor: [30, 20],
        });

        const marker = L.marker([city.lat, city.lng], { icon, interactive: false });
        marker.addTo(mapRef.current);

        // 순차 fade-in
        const el = marker.getElement();
        if (el) {
          el.style.opacity = "0";
          el.style.transition = "opacity 0.45s cubic-bezier(0.22,1,0.36,1)";
          setTimeout(() => { el.style.opacity = "1"; }, 80 + i * 55);
        }

        markersRef.current.push(marker);
      });
    };

    // 지도 초기화 완료를 기다림
    if (mapRef.current) {
      tryAddMarkers();
    } else {
      const id = setInterval(() => {
        if (mapRef.current) {
          clearInterval(id);
          tryAddMarkers();
        }
      }, 150);
    }
  }, [days, selectedRegion, animationKey]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
