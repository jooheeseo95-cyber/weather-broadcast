import { WeatherDay } from "./weather";

const SKY_LABEL: Record<string, string> = {
  sunny: "맑겠으며",
  partlyCloudy: "구름이 조금 끼겠으며",
  cloudy: "흐리겠으며",
  rainy: "비가 내리겠으며",
  snowy: "눈이 내리겠으며",
};

// 아나운서 스타일 날씨 낭독 스크립트 생성
export function buildWeatherScript(days: WeatherDay[], location = "서울"): string[] {
  const sentences: string[] = [];

  sentences.push(`안녕하십니까. ${location} 주간 날씨입니다.`);

  for (const day of days) {
    const skyText = SKY_LABEL[day.sky] ?? "날씨가 이어지겠으며";
    sentences.push(
      `${day.dayLabel}은 ${skyText}, 낮 최고기온 ${day.high}도, 아침 최저기온 ${day.low}도가 되겠습니다.`
    );
  }

  sentences.push("이상으로 날씨 예보를 마치겠습니다.");

  return sentences;
}

export class WeatherTTS {
  private utterances: SpeechSynthesisUtterance[] = [];
  private currentIndex = 0;
  private onProgress?: (index: number) => void;
  private onEnd?: () => void;
  private maleVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.loadVoice();
      // 음성 목록이 비동기로 로드될 경우 대비
      window.speechSynthesis.onvoiceschanged = () => this.loadVoice();
    }
  }

  private loadVoice() {
    const voices = window.speechSynthesis.getVoices();
    const koVoices = voices.filter((v) => v.lang.startsWith("ko"));

    // 남성 목소리 우선 선택
    const male = koVoices.find(
      (v) =>
        v.name.toLowerCase().includes("male") ||
        v.name.includes("남") ||
        v.name.includes("남성") ||
        v.name.includes("In-jun") ||
        v.name.includes("Jinho")
    );
    this.maleVoice = male ?? koVoices[0] ?? null;
  }

  prepare(
    sentences: string[],
    onProgress: (sentenceIndex: number) => void,
    onEnd: () => void
  ) {
    this.stop();
    this.utterances = [];
    this.currentIndex = 0;
    this.onProgress = onProgress;
    this.onEnd = onEnd;

    sentences.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ko-KR";
      u.rate = 0.88;   // 아나운서처럼 약간 느리게
      u.pitch = 0.85;  // 낮은 pitch → 남성 톤
      u.volume = 1;
      if (this.maleVoice) u.voice = this.maleVoice;

      u.onstart = () => {
        this.currentIndex = i;
        this.onProgress?.(i);
      };
      u.onend = () => {
        if (i === sentences.length - 1) {
          this.onProgress?.(-1);
          this.onEnd?.();
        }
      };

      this.utterances.push(u);
    });
  }

  play() {
    if (!("speechSynthesis" in window)) return;
    // 다시 목소리 로드 (Chrome 버그 대응)
    this.loadVoice();
    this.utterances.forEach((u) => {
      if (this.maleVoice) u.voice = this.maleVoice;
      window.speechSynthesis.speak(u);
    });
  }

  stop() {
    if (typeof window !== "undefined") {
      window.speechSynthesis.cancel();
    }
    this.onProgress?.(-1);
  }

  isSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }
}
