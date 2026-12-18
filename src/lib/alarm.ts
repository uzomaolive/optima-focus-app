type AlarmSoundOptions = {
  volume: number;
  vibrate: boolean;
  durationMs?: number;
  onFinished?: () => void;
};

const DEFAULT_DURATION_MS = 30_000;
const PATTERN_INTERVAL_MS = 1_400;

let audioContext: AudioContext | null = null;
let patternTimer: ReturnType<typeof setInterval> | null = null;
let finishTimer: ReturnType<typeof setTimeout> | null = null;
let vibrationTimer: ReturnType<typeof setInterval> | null = null;
let activeOscillators = new Set<OscillatorNode>();
let finishCallback: (() => void) | null = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  if (audioContext) return audioContext;

  const AudioCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;

  try {
    audioContext = new AudioCtor();
    return audioContext;
  } catch (error) {
    console.warn('Could not create alarm audio:', error);
    return null;
  }
};

export const unlockAlarmAudio = () => {
  const context = getAudioContext();
  if (!context) return;
  if (context.state === 'suspended') {
    void context.resume().catch((error) => {
      console.warn('Could not start alarm audio:', error);
    });
  }
};

const playBeep = (
  context: AudioContext,
  startAt: number,
  frequency: number,
  duration: number,
  level: number,
) => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, level), startAt + 0.02);
  gain.gain.setValueAtTime(Math.max(0.0001, level), startAt + duration - 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  activeOscillators.add(oscillator);
  oscillator.onended = () => {
    activeOscillators.delete(oscillator);
    try {
      oscillator.disconnect();
      gain.disconnect();
    } catch {
      // The nodes may already be disconnected.
    }
  };
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
};

const playPattern = (context: AudioContext, volume: number) => {
  const start = context.currentTime + 0.02;
  const level = Math.min(1, Math.max(0, volume)) * 0.4;
  playBeep(context, start, 880, 0.14, level);
  playBeep(context, start + 0.2, 1175, 0.14, level);
  playBeep(context, start + 0.4, 880, 0.16, level);
};

const startVibration = () => {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const pattern = [300, 180, 300, 180, 300];
  navigator.vibrate(pattern);
  vibrationTimer = setInterval(() => navigator.vibrate(pattern), PATTERN_INTERVAL_MS);
};

const stopVibration = () => {
  if (vibrationTimer) {
    clearInterval(vibrationTimer);
    vibrationTimer = null;
  }
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(0);
  }
};

export const stopAlarmSound = () => {
  if (patternTimer) {
    clearInterval(patternTimer);
    patternTimer = null;
  }
  if (finishTimer) {
    clearTimeout(finishTimer);
    finishTimer = null;
  }
  stopVibration();
  activeOscillators.forEach((oscillator) => {
    try {
      oscillator.stop();
    } catch {
      // The oscillator may have already ended.
    }
  });
  activeOscillators = new Set();
  finishCallback = null;
};

export const startAlarmSound = ({
  volume,
  vibrate,
  durationMs = DEFAULT_DURATION_MS,
  onFinished,
}: AlarmSoundOptions) => {
  stopAlarmSound();
  finishCallback = onFinished ?? null;

  const context = getAudioContext();
  if (context) {
    unlockAlarmAudio();
    playPattern(context, volume);
    patternTimer = setInterval(() => {
      if (audioContext) playPattern(audioContext, volume);
    }, PATTERN_INTERVAL_MS);
  }

  if (vibrate) startVibration();

  finishTimer = setTimeout(() => {
    const callback = finishCallback;
    stopAlarmSound();
    callback?.();
  }, durationMs);
};
