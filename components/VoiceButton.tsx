"use client";

interface Props {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  disabled?: boolean;
}

export default function VoiceButton({ isPlaying, onPlay, onStop, disabled }: Props) {
  return (
    <button
      onClick={isPlaying ? onStop : onPlay}
      disabled={disabled}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm
        transition-all duration-200
        ${isPlaying
          ? "bg-red-600 hover:bg-red-700 text-white"
          : "bg-[#1A2B5E] hover:bg-[#2A3F8A] text-white border border-[#2A3F8A]"
        }
        disabled:opacity-40 disabled:cursor-not-allowed
      `}
      title={isPlaying ? "낭독 중지" : "날씨 낭독"}
    >
      {isPlaying ? (
        <>
          {/* 정지 아이콘 */}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="3" y="2" width="4" height="12" rx="1" />
            <rect x="9" y="2" width="4" height="12" rx="1" />
          </svg>
          낭독 중지
        </>
      ) : (
        <>
          {/* 마이크 아이콘 */}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="5" y="1" width="6" height="9" rx="3" />
            <path d="M2 7a6 6 0 0 0 12 0" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <line x1="8" y1="13" x2="8" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="5" y1="15" x2="11" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          날씨 낭독
        </>
      )}
    </button>
  );
}
