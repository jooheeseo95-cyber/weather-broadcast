"use client";

import { useEffect, useRef, useState } from "react";
import { WeatherDay } from "@/lib/weather";

interface Props {
  days: WeatherDay[];
  isOpen: boolean;
  onClose: () => void;
}

// Remotion Player를 동적으로 로드 (SSR 차단)
export default function RemotionPreview({ days, isOpen, onClose }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<unknown>(null);
  const [mounted, setMounted] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [renderDone, setRenderDone] = useState(false);

  useEffect(() => {
    if (!isOpen || !mountRef.current || mounted) return;
    setMounted(true);

    (async () => {
      const { Player } = await import("@remotion/player");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { WeatherVideo } = await import("../remotion/WeatherVideo") as any;
      const React = (await import("react")).default;
      const { createRoot } = await import("react-dom/client");

      if (!mountRef.current) return;

      const root = createRoot(mountRef.current);
      root.render(
        React.createElement(Player, {
          component: WeatherVideo,
          inputProps: { days, location: "서울" },
          durationInFrames: 180,
          fps: 30,
          compositionWidth: 1280,
          compositionHeight: 720,
          style: { width: "100%", borderRadius: "12px" },
          controls: true,
          autoPlay: true,
          loop: false,
          ref: (p: unknown) => { playerRef.current = p; },
        })
      );
    })();
  }, [isOpen, mounted, days]);

  async function handleRender(resolution: "hd" | "fhd") {
    setRendering(true);
    setRenderDone(false);
    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          days,
          location: "서울",
          compositionId: resolution === "fhd" ? "WeatherVideoFHD" : "WeatherVideo",
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `weather_${resolution}_remotion.mp4`;
      a.click();
      URL.revokeObjectURL(url);
      setRenderDone(true);
    } catch (e) {
      console.error(e);
      alert("렌더링 실패. 터미널에서 npx remotion render로 직접 렌더링하세요.");
    } finally {
      setRendering(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[#0D1B3E] border border-[#2A3F8A] rounded-2xl w-full max-w-4xl overflow-hidden">
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#1A2B5E]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-400" />
            <span className="text-white font-bold text-sm">Remotion 미리보기</span>
            <span className="text-blue-400 text-xs bg-[#1A2B5E] px-2 py-0.5 rounded">
              1280×720 · 30fps · 6초
            </span>
          </div>
          <button onClick={onClose} className="text-blue-400 hover:text-white text-lg">✕</button>
        </div>

        {/* Player 영역 */}
        <div className="p-4">
          <div ref={mountRef} className="w-full aspect-video bg-[#0a1628] rounded-xl overflow-hidden flex items-center justify-center">
            {!mounted && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-400 border-t-yellow-400 rounded-full animate-spin" />
                <p className="text-blue-300 text-sm">Remotion 로딩 중...</p>
              </div>
            )}
          </div>
        </div>

        {/* 렌더링 버튼 */}
        <div className="px-5 pb-5 flex items-center gap-3 flex-wrap">
          <button
            onClick={() => handleRender("hd")}
            disabled={rendering}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-[#0D1B3E] font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            {rendering ? (
              <><span className="w-4 h-4 border-2 border-[#0D1B3E] border-t-transparent rounded-full animate-spin inline-block" />렌더링 중...</>
            ) : (
              <><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 12h12v2H2v-2zM8 10L3 5h3V1h4v4h3L8 10z" /></svg>MP4 내보내기 HD</>
            )}
          </button>

          <button
            onClick={() => handleRender("fhd")}
            disabled={rendering}
            className="flex items-center gap-2 bg-[#1A2B5E] hover:bg-[#2A3F8A] disabled:opacity-50 text-white border border-[#2A3F8A] px-5 py-2.5 rounded-lg text-sm transition-colors font-medium"
          >
            MP4 내보내기 FHD
          </button>

          {renderDone && (
            <span className="text-green-400 text-sm">✓ 다운로드 완료</span>
          )}

          <div className="ml-auto text-blue-400 text-xs">
            또는 터미널에서:{" "}
            <code className="bg-[#1A2B5E] px-2 py-0.5 rounded font-mono">
              npx remotion studio remotion/index.ts
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
