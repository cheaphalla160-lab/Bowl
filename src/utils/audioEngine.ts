import { KitchenWord } from '../data/kitchenVocab';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicEnabled = true;
  private sfxEnabled = true;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusic();
    }
  }

  public isMusicEnabled() {
    return this.musicEnabled;
  }

  public isSfxEnabled() {
    return this.sfxEnabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  // Cheerful C-major pentatonic / playful marimba background loop (~108 BPM)
  public startMusic() {
    if (!this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || this.musicTimer !== null) return;

    // 16-step bouncy nursery/kitchen melody in Hz
    const melodyNotes = [
      523.25, 0, 659.25, 783.99, // C5, -, E5, G5
      659.25, 587.33, 523.25, 0, // E5, D5, C5, -
      698.46, 0, 880.0, 783.99,  // F5, -, A5, G5
      659.25, 587.33, 523.25, 392.0, // E5, D5, C5, G4
      523.25, 659.25, 783.99, 1046.5, // C5, E5, G5, C6
      880.0, 783.99, 659.25, 0,  // A5, G5, E5, -
      587.33, 659.25, 698.46, 783.99, // D5, E5, F5, G5
      659.25, 587.33, 523.25, 0, // E5, D5, C5, -
    ];

    const bassNotes = [
      261.63, 0, 196.0, 0,
      261.63, 0, 196.0, 0,
      174.61, 0, 220.0, 0,
      196.0, 0, 261.63, 0,
      261.63, 0, 196.0, 0,
      220.0, 0, 196.0, 0,
      174.61, 0, 196.0, 0,
      261.63, 0, 196.0, 0,
    ];

    const stepMs = 260;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || !this.musicGain) return;
      if (this.ctx.state !== 'running') return;

      const idx = this.musicStep % melodyNotes.length;
      const mel = melodyNotes[idx];
      const bass = bassNotes[idx];
      const now = this.ctx.currentTime;

      if (mel > 0) {
        this.playMarimbaNote(mel, now, 0.22, 0.28, 'sine');
      }
      if (bass > 0) {
        this.playMarimbaNote(bass, now, 0.28, 0.16, 'triangle');
      }

      this.musicStep = (this.musicStep + 1) % melodyNotes.length;
    }, stepMs);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMarimbaNote(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    type: OscillatorType
  ) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.22,
    delay = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);
    }

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  public playStretch() {
    this.playTone(180, 240, 0.08, 'triangle', 0.09);
  }

  public playLaunch() {
    this.playTone(320, 740, 0.22, 'sine', 0.2);
    this.playTone(480, 960, 0.18, 'triangle', 0.12, 0.05);
  }

  public playWoodKnock() {
    this.playTone(170, 90, 0.09, 'triangle', 0.18);
  }

  public playItemHit(word: KitchenWord) {
    switch (word) {
      case 'glass':
        // Bright crystal chime
        this.playTone(1320, 1480, 0.24, 'sine', 0.22);
        this.playTone(1980, 1980, 0.18, 'sine', 0.12, 0.03);
        break;
      case 'cup':
        // Warm porcelain tap
        this.playTone(940, 880, 0.16, 'sine', 0.2);
        break;
      case 'plate':
        // Ceramic clink
        this.playTone(1120, 1020, 0.18, 'triangle', 0.2);
        break;
      case 'bowl':
        // Round hollow ceramic tone
        this.playTone(720, 660, 0.2, 'sine', 0.22);
        break;
      case 'bottle':
        // Hollow bottle pop
        this.playTone(460, 680, 0.15, 'sine', 0.2);
        break;
    }
  }

  public playSuccess() {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.22, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.22, 0.09);
    this.playTone(783.99, 783.99, 0.16, 'triangle', 0.24, 0.18);
    this.playTone(1046.5, 1046.5, 0.28, 'sine', 0.24, 0.27);
  }

  public playWrong() {
    this.playTone(340, 220, 0.2, 'triangle', 0.16, 0);
    this.playTone(250, 180, 0.22, 'triangle', 0.14, 0.12);
  }

  public playShelfPlace() {
    this.playTone(587.33, 880, 0.14, 'sine', 0.2);
  }

  public playRoundEnd() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.24, 'triangle', 0.2, i * 0.09);
    });
  }
}

export const audioEngine = new AudioEngine();

export function speakEnglish(text: string, rate = 0.88): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang === 'en-US' && v.name.toLowerCase().includes('natural')) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferredVoice) {
        utter.voice = preferredVoice;
      }
      utter.lang = 'en-US';
      utter.rate = rate;
      utter.pitch = 1.06;
      utter.volume = 1;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

export function speakTargetPrompt(word: KitchenWord) {
  const friendlyLabel = word.charAt(0).toUpperCase() + word.slice(1);
  return speakEnglish(`${friendlyLabel}! Find the ${word}!`, 0.88);
}

export function speakSingleWord(word: KitchenWord) {
  return speakEnglish(word, 0.82);
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function listenForKitchenWord(
  expectedWord: KitchenWord,
  onResult: (matched: boolean, heardText: string) => void,
  onEnd?: () => void
): () => void {
  if (typeof window === 'undefined') {
    onEnd?.();
    return () => {};
  }
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    onEnd?.();
    return () => {};
  }

  const recognition = new Rec();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      onEnd?.();
    }
  };

  recognition.onresult = (event) => {
    const firstResult = event.results?.[0];
    const heard = firstResult?.[0]?.transcript?.toLowerCase().trim() ?? '';
    const synonyms: Record<KitchenWord, string[]> = {
      bowl: ['bowl', 'ball', 'bow', 'bold', 'boil'],
      plate: ['plate', 'play', 'late', 'plates'],
      glass: ['glass', 'grass', 'class', 'glasses'],
      cup: ['cup', 'cap', 'cub', 'cups', 'cop'],
      bottle: ['bottle', 'bottles', 'battle', 'model'],
    };
    const matched = synonyms[expectedWord].some((s) => heard.includes(s));
    onResult(matched, heard);
    finish();
  };

  recognition.onerror = () => {
    finish();
  };

  recognition.onend = () => {
    finish();
  };

  try {
    recognition.start();
  } catch {
    finish();
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
