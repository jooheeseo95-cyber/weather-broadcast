import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import os from "os";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { days, location = "서울", compositionId = "WeatherVideo" } = body;

    // Remotion 번들 + 렌더링 (Node.js 전용)
    const { bundle } = await import("@remotion/bundler");
    const { renderMedia, selectComposition } = await import("@remotion/renderer");

    const entryPoint = path.join(process.cwd(), "remotion", "index.ts");
    const outputPath = path.join(os.tmpdir(), `weather_${Date.now()}.mp4`);

    // 번들
    const bundleLocation = await bundle({
      entryPoint,
      webpackOverride: (config) => config,
    });

    // 컴포지션 선택
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps: { days, location },
    });

    // 렌더링
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation: outputPath,
      inputProps: { days, location },
    });

    const buffer = fs.readFileSync(outputPath);
    fs.unlinkSync(outputPath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="weather_${compositionId}.mp4"`,
      },
    });
  } catch (err) {
    console.error("Remotion 렌더링 오류:", err);
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
