"use client";

import { useState, useEffect } from "react";
import { WeatherDay } from "@/lib/weather";

interface Props {
  days: WeatherDay[];
  targetRef: React.RefObject<HTMLDivElement | null>;
}

type Resolution = "1280x720" | "1920x1080";
type FPS = 30 | 60;

export default function ExportButton({ days, targetRef }: Props) {
  const [exporting, setExporting] = useState(false);
  const [resolution, setResolution] = useState<Resolution>("1280x720");
  const [fps, setFps] = useState<FPS>(30);
  const [showOptions, setShowOptions] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported("VideoEncoder" in window && "VideoFrame" in window);
  }, []);

  async function handleExport() {
    if (!targetRef.current || !isSupported) return;
    setExporting(true);
    setShowOptions(false);

    try {
      const [width, height] = resolution.split("x").map(Number);
      const duration = 4; // 초
      const totalFrames = duration * fps;

      // mp4-muxer 동적 import
      const { Muxer, ArrayBufferTarget } = await import("mp4-muxer");

      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: { codec: "avc", width, height },
        fastStart: "in-memory",
      });

      let encodedChunks: EncodedVideoChunk[] = [];

      const encoder = new VideoEncoder({
        output: (chunk) => encodedChunks.push(chunk),
        error: (e) => console.error("VideoEncoder error:", e),
      });

      encoder.configure({
        codec: "avc1.42001f",
        width,
        height,
        bitrate: width >= 1920 ? 8_000_000 : 4_000_000,
        framerate: fps,
      });

      // 대상 엘리먼트를 Canvas로 캡처
      const el = targetRef.current;
      const srcWidth = el.offsetWidth;
      const srcHeight = el.offsetHeight;

      // 각 프레임: 아나메이션 진행 시뮬레이션
      for (let f = 0; f < totalFrames; f++) {
        const progress = f / totalFrames; // 0~1

        const offscreen = new OffscreenCanvas(width, height);
        const ctx = offscreen.getContext("2d")!;

        // 배경
        ctx.fillStyle = "#0D1B3E";
        ctx.fillRect(0, 0, width, height);

        // 헤더
        ctx.fillStyle = "white";
        ctx.font = `bold ${Math.round(height * 0.045)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("주간 날씨", width / 2, height * 0.1);

        // 카드들
        const cardCount = days.length;
        const cardW = (width * 0.9) / cardCount;
        const cardH = height * 0.7;
        const startX = width * 0.05;
        const startY = height * 0.18;

        days.forEach((day, i) => {
          const cardProgress = Math.min(1, Math.max(0, (progress - i * 0.1) / 0.5));
          const opacity = cardProgress;
          const yOffset = (1 - cardProgress) * 40;

          const cx = startX + i * cardW;
          const cy = startY + yOffset;

          ctx.save();
          ctx.globalAlpha = opacity;

          // 카드 배경
          ctx.fillStyle = "#1A2B5E";
          roundRect(ctx, cx + 4, cy, cardW - 8, cardH, 12);
          ctx.fill();

          // 요일
          ctx.fillStyle = "white";
          ctx.font = `bold ${Math.round(cardW * 0.2)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText(day.dayLabel, cx + cardW / 2, cy + cardH * 0.18);

          // 기온
          ctx.fillStyle = "#F5C518";
          ctx.font = `bold ${Math.round(cardW * 0.22)}px sans-serif`;
          ctx.fillText(`${day.high}°`, cx + cardW * 0.35, cy + cardH * 0.72);

          ctx.fillStyle = "#4FC3F7";
          ctx.font = `bold ${Math.round(cardW * 0.18)}px sans-serif`;
          ctx.fillText(`${day.low}°`, cx + cardW * 0.72, cy + cardH * 0.75);

          // 슬래시
          ctx.fillStyle = "#888";
          ctx.font = `${Math.round(cardW * 0.18)}px sans-serif`;
          ctx.fillText("/", cx + cardW * 0.54, cy + cardH * 0.74);

          // 기온 막대
          const allHighs = days.map((d) => d.high);
          const allLows  = days.map((d) => d.low);
          const gMin = Math.min(...allLows);
          const gMax = Math.max(...allHighs);
          const gRange = gMax - gMin || 1;

          const barY = cy + cardH * 0.88;
          const barTotalW = cardW - 20;
          const barH = 4;
          const lowPct  = (day.low  - gMin) / gRange;
          const highPct = (day.high - gMin) / gRange;

          ctx.fillStyle = "#0D1B3E";
          roundRect(ctx, cx + 10, barY, barTotalW, barH, 2);
          ctx.fill();

          const grad = ctx.createLinearGradient(
            cx + 10 + lowPct * barTotalW * cardProgress,
            barY,
            cx + 10 + highPct * barTotalW * cardProgress,
            barY
          );
          grad.addColorStop(0, "#4FC3F7");
          grad.addColorStop(1, "#F5C518");
          ctx.fillStyle = grad;
          roundRect(
            ctx,
            cx + 10 + lowPct * barTotalW,
            barY,
            (highPct - lowPct) * barTotalW * cardProgress,
            barH,
            2
          );
          ctx.fill();

          ctx.restore();
        });

        const videoFrame = new VideoFrame(offscreen, {
          timestamp: (f / fps) * 1_000_000,
          duration: (1 / fps) * 1_000_000,
        });
        encoder.encode(videoFrame, { keyFrame: f % (fps * 2) === 0 });
        videoFrame.close();
      }

      await encoder.flush();

      encodedChunks.forEach((chunk) => {
        muxer.addVideoChunk(chunk);
      });

      muxer.finalize();

      const { buffer } = target;
      const blob = new Blob([buffer], { type: "video/mp4" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `weather_${resolution}_${fps}fps.mp4`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("MP4 내보내기 오류:", err);
      alert("MP4 내보내기에 실패했습니다.\n최신 Chrome/Edge 브라우저를 사용해 주세요.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowOptions((v) => !v)}
        disabled={exporting || !isSupported}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm
          bg-[#1A2B5E] hover:bg-[#2A3F8A] text-white border border-[#2A3F8A]
          transition-all duration-200
          disabled:opacity-40 disabled:cursor-not-allowed
        `}
        title={!isSupported ? "Chrome/Edge에서만 지원됩니다" : "MP4로 내보내기"}
      >
        {exporting ? (
          <>
            <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            인코딩 중...
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 12h12v2H2v-2zM8 10L3 5h3V1h4v4h3L8 10z" />
            </svg>
            MP4 내보내기
          </>
        )}
      </button>

      {showOptions && !exporting && (
        <div className="absolute bottom-12 right-0 bg-[#1A2B5E] border border-[#2A3F8A] rounded-xl p-4 w-56 shadow-xl z-50">
          <p className="text-white text-xs font-bold mb-3">내보내기 설정</p>

          <div className="mb-3">
            <p className="text-blue-300 text-xs mb-1">해상도</p>
            {(["1280x720", "1920x1080"] as Resolution[]).map((r) => (
              <label key={r} className="flex items-center gap-2 text-white text-xs cursor-pointer mb-1">
                <input
                  type="radio"
                  name="res"
                  checked={resolution === r}
                  onChange={() => setResolution(r)}
                  className="accent-yellow-400"
                />
                {r === "1280x720" ? "HD (1280×720)" : "FHD (1920×1080)"}
              </label>
            ))}
          </div>

          <div className="mb-4">
            <p className="text-blue-300 text-xs mb-1">프레임레이트</p>
            {([30, 60] as FPS[]).map((f) => (
              <label key={f} className="flex items-center gap-2 text-white text-xs cursor-pointer mb-1">
                <input
                  type="radio"
                  name="fps"
                  checked={fps === f}
                  onChange={() => setFps(f)}
                  className="accent-yellow-400"
                />
                {f}fps
              </label>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-[#0D1B3E] font-bold text-sm py-2 rounded-lg transition-colors"
          >
            내보내기 시작
          </button>
        </div>
      )}
    </div>
  );
}

function roundRect(
  ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
