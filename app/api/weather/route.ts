import { NextRequest, NextResponse } from "next/server";
import { latLngToGrid } from "@/lib/grid";
import { fetchWeatherServer } from "@/lib/weather";
import { SAMPLE_DATA, fillSampleDates } from "@/lib/sample-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get("lat") ?? "37.5665");
  const lng = parseFloat(searchParams.get("lng") ?? "126.9780");

  try {
    const { nx, ny } = latLngToGrid(lat, lng);
    const data = await fetchWeatherServer(nx, ny);
    return NextResponse.json(data);
  } catch (err) {
    console.error("날씨 API 오류, 샘플 데이터 사용:", err);
    return NextResponse.json(fillSampleDates(SAMPLE_DATA));
  }
}
