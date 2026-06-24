"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { WeatherDay, fetchWeather } from "@/lib/weather";
import { fillSampleDates, SAMPLE_DATA } from "@/lib/sample-data";
import { WeatherTTS, buildWeatherScript } from "@/lib/tts";
import WeeklyView from "@/components/WeeklyView";
import MapView from "@/components/MapView";
import VoiceButton from "@/components/VoiceButton";
import ExportButton from "@/components/ExportButton";
import dynamic from "next/dynamic";

const RemotionPreview = dynamic(() => import("@/components/RemotionPreview"), { ssr: false });

type ViewMode = "weekly" | "map";

const DEFAULT_LAT = 37.5665;
const DEFAULT_LNG = 126.9780;
const LOCATION_NAME = "서울";

export default function HomePage() {
  const [days, setDays] = useState<WeatherDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("weekly");
  const [animationKey, setAnimationKey] = useState(0);
  const [activeDayIndex, setActiveDayIndex] = useState(-1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showRemotion, setShowRemotion] = useState(false);
  const ttsRef = useRef<WeatherTTS | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // 날씨 데이터 로딩
  useEffect(() => {
    async function load() {
      try {
        const data = await fetchWeather(DEFAULT_LAT, DEFAULT_LNG);
        setDays(data);
      } catch {
        setDays(fillSampleDates(SAMPLE_DATA));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // TTS 초기화
  useEffect(() => {
    ttsRef.current = new WeatherTTS();
  }, []);

  // 다시 재생
  const handleReplay = useCallback(() => {
    setAnimationKey((k) => k + 1);
  }, []);

  // 음성 낭독
  const handleSpeak = useCallback(() => {
    if (!ttsRef.current || !days.length) return;
    const sentences = buildWeatherScript(days, LOCATION_NAME);
    ttsRef.current.prepare(
      sentences,
      (idx) => {
        // idx 0 = 인트로, 1~n = 날씨 카드, 마지막 = 아웃트로
        const cardIdx = idx - 1;
        setActiveDayIndex(cardIdx >= 0 && cardIdx < days.length ? cardIdx : -1);
      },
      () => setIsSpeaking(false)
    );
    ttsRef.current.play();
    setIsSpeaking(true);
  }, [days]);

  const handleStopSpeak = useCallback(() => {
    ttsRef.current?.stop();
    setIsSpeaking(false);
    setActiveDayIndex(-1);
  }, []);

  const [nowStr, setNowStr] = useState({ date: "", time: "" });
  useEffect(() => {
    function update() {
      const now = new Date();
      setNowStr({
        date: `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`,
        time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      });
    }
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#0D1B3E] text-white flex flex-col">
      {/* 헤더 */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-[#1A2B5E]">
        <div className="flex items-center gap-3">
          {/* MBC 스타일 로고 */}
          <div className="bg-[#1A2B5E] border border-[#2A3F8A] px-3 py-1.5 rounded">
            <span className="text-xs text-blue-300 block leading-tight">WEATHER</span>
            <span className="text-sm font-bold text-white leading-tight">주간날씨</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{LOCATION_NAME} 주간 날씨</h1>
            <p className="text-xs text-blue-300">{nowStr.date} {nowStr.time} 현재</p>
          </div>
        </div>

        {/* 뷰 전환 탭 */}
        <div className="flex items-center gap-2 bg-[#1A2B5E] rounded-lg p-1">
          <button
            onClick={() => setViewMode("weekly")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              viewMode === "weekly"
                ? "bg-yellow-500 text-[#0D1B3E]"
                : "text-blue-300 hover:text-white"
            }`}
          >
            주간 카드
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              viewMode === "map"
                ? "bg-yellow-500 text-[#0D1B3E]"
                : "text-blue-300 hover:text-white"
            }`}
          >
            지도
          </button>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8" ref={contentRef}>
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-400 border-t-yellow-400 rounded-full animate-spin" />
            <p className="text-blue-300 text-sm">날씨 정보를 불러오는 중...</p>
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {viewMode === "weekly" ? (
                <motion.div
                  key="weekly"
                  initial={{ opacity: 0, x: -8, filter: "blur(3px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: -8, filter: "blur(3px)" }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WeeklyView
                    days={days}
                    activeDayIndex={activeDayIndex}
                    animationKey={animationKey}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="map"
                  initial={{ opacity: 0, x: 8, filter: "blur(3px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 8, filter: "blur(3px)" }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <MapView days={days} animationKey={animationKey} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* 하단 컨트롤 바 */}
      <footer className="px-6 py-4 border-t border-[#1A2B5E] flex items-center justify-between flex-wrap gap-3">
        {/* 좌측: 날씨 출처 */}
        <p className="text-xs text-blue-400">
          기상청 단기예보 API · {LOCATION_NAME} ({DEFAULT_LAT}°N, {DEFAULT_LNG}°E)
        </p>

        {/* 우측: 버튼들 */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* 다시 재생 */}
          <button
            onClick={handleReplay}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-[#1A2B5E] hover:bg-[#2A3F8A] text-white border border-[#2A3F8A] transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
              <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
            </svg>
            다시 재생
          </button>

          {/* 음성 낭독 */}
          <VoiceButton
            isPlaying={isSpeaking}
            onPlay={handleSpeak}
            onStop={handleStopSpeak}
            disabled={loading || !days.length}
          />

          {/* Remotion 영상 제작 */}
          <button
            onClick={() => setShowRemotion(true)}
            disabled={loading || !days.length}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-yellow-500 hover:bg-yellow-400 text-[#0D1B3E] font-bold transition-all disabled:opacity-40"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/>
              <polygon points="6,5 12,8 6,11" fill="currentColor"/>
            </svg>
            Remotion 영상 제작
          </button>

          {/* WebCodecs MP4 내보내기 */}
          <ExportButton days={days} targetRef={contentRef} />
        </div>
      </footer>
      {/* Remotion 미리보기 모달 */}
      <RemotionPreview
        days={days}
        isOpen={showRemotion}
        onClose={() => setShowRemotion(false)}
      />
    </div>
  );
}
