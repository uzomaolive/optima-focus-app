'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CloudRain,
  Flame,
  Volume2,
  VolumeX,
  Waves as WavesIcon,
  Wind,
  X,
} from 'lucide-react';
import {
  SOUND_CHANNELS,
  SOUND_PRESETS,
  loadSoundSettings,
  saveSoundSettings,
} from '@/lib/sound';
import type { SoundChannel, SoundPreset, SoundSettings } from '@/lib/sound';

const CHANNEL_ICONS = {
  rain: CloudRain,
  wind: Wind,
  fire: Flame,
  waves: WavesIcon,
};

const CHANNEL_GAIN = {
  rain: 0.45,
  wind: 0.5,
  fire: 0.5,
  waves: 0.55,
};

type Engine = {
  context: AudioContext;
  master: GainNode;
  channels: Record<SoundChannel, { gain: GainNode }>;
  crackleTimer: number | null;
  shortBuffer: AudioBuffer;
};

const createNoiseBuffer = (context: AudioContext, seconds: number, brown = false) => {
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;

  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * white) / 1.02;
      data[index] = last * 3.5;
    } else {
      data[index] = white;
    }
  }

  return buffer;
};

const buildEngine = (context: AudioContext, settings: SoundSettings): Engine => {
  const master = context.createGain();
  master.gain.value = settings.master * 0.7;
  master.connect(context.destination);

  const white = createNoiseBuffer(context, 2);
  const brown = createNoiseBuffer(context, 2, true);
  const shortBuffer = createNoiseBuffer(context, 0.2);

  const rainSource = context.createBufferSource();
  rainSource.buffer = white;
  rainSource.loop = true;
  const rainHigh = context.createBiquadFilter();
  rainHigh.type = 'highpass';
  rainHigh.frequency.value = 1200;
  rainHigh.Q.value = 0.6;
  const rainLow = context.createBiquadFilter();
  rainLow.type = 'lowpass';
  rainLow.frequency.value = 7000;
  const rainGain = context.createGain();
  rainGain.gain.value = settings.channels.rain * CHANNEL_GAIN.rain;
  rainSource.connect(rainHigh).connect(rainLow).connect(rainGain).connect(master);
  rainSource.start();

  const windSource = context.createBufferSource();
  windSource.buffer = white;
  windSource.loop = true;
  const windFilter = context.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.value = 500;
  windFilter.Q.value = 0.8;
  const windSwell = context.createGain();
  windSwell.gain.value = 1;
  const windGain = context.createGain();
  windGain.gain.value = settings.channels.wind * CHANNEL_GAIN.wind;
  windSource.connect(windFilter).connect(windSwell).connect(windGain).connect(master);

  const windLfo = context.createOscillator();
  windLfo.type = 'sine';
  windLfo.frequency.value = 0.07;
  const windFilterDepth = context.createGain();
  windFilterDepth.gain.value = 220;
  const windSwellDepth = context.createGain();
  windSwellDepth.gain.value = 0.22;
  windLfo.connect(windFilterDepth).connect(windFilter.frequency);
  windLfo.connect(windSwellDepth).connect(windSwell.gain);
  windLfo.start();
  windSource.start();

  const wavesSource = context.createBufferSource();
  wavesSource.buffer = white;
  wavesSource.loop = true;
  const wavesFilter = context.createBiquadFilter();
  wavesFilter.type = 'lowpass';
  wavesFilter.frequency.value = 650;
  const wavesSwell = context.createGain();
  wavesSwell.gain.value = 1;
  const wavesGain = context.createGain();
  wavesGain.gain.value = settings.channels.waves * CHANNEL_GAIN.waves;
  wavesSource.connect(wavesFilter).connect(wavesSwell).connect(wavesGain).connect(master);

  const wavesLfo = context.createOscillator();
  wavesLfo.type = 'sine';
  wavesLfo.frequency.value = 0.08;
  const wavesDepth = context.createGain();
  wavesDepth.gain.value = 0.35;
  wavesLfo.connect(wavesDepth).connect(wavesSwell.gain);
  wavesLfo.start();
  wavesSource.start();

  const fireSource = context.createBufferSource();
  fireSource.buffer = brown;
  fireSource.loop = true;
  const fireFilter = context.createBiquadFilter();
  fireFilter.type = 'lowpass';
  fireFilter.frequency.value = 900;
  const fireGain = context.createGain();
  fireGain.gain.value = settings.channels.fire * CHANNEL_GAIN.fire;
  fireSource.connect(fireFilter).connect(fireGain).connect(master);
  fireSource.start();

  return {
    context,
    master,
    channels: {
      rain: { gain: rainGain },
      wind: { gain: windGain },
      fire: { gain: fireGain },
      waves: { gain: wavesGain },
    },
    crackleTimer: null,
    shortBuffer,
  };
};

const applyMix = (settings: SoundSettings, engine: Engine) => {
  const now = engine.context.currentTime;
  engine.master.gain.setTargetAtTime(settings.master * 0.7, now, 0.05);
  (Object.keys(settings.channels) as SoundChannel[]).forEach((channel) => {
    engine.channels[channel].gain.gain.setTargetAtTime(
      settings.channels[channel] * CHANNEL_GAIN[channel],
      now,
      0.05,
    );
  });
};

const playCrackle = (engine: Engine) => {
  const { context } = engine;
  const source = context.createBufferSource();
  source.buffer = engine.shortBuffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1200 + Math.random() * 1800;
  filter.Q.value = 1.1;
  const gain = context.createGain();
  const now = context.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  source.connect(filter).connect(gain).connect(engine.channels.fire.gain);
  source.start(now);
  source.stop(now + 0.15);
};

export default function SoundStudio() {
  const [settings, setSettings] = useState<SoundSettings>(() => loadSoundSettings());
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const engineRef = useRef<Engine | null>(null);
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    saveSoundSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.crackleTimer) clearTimeout(engine.crackleTimer);
    void engine.context.close();
    engineRef.current = null;
  }, []);

  const startCrackles = (engine: Engine) => {
    const schedule = () => {
      const current = engineRef.current;
      if (!current || current !== engine || current.context.state !== 'running') return;
      if (current.channels.fire.gain.gain.value > 0.01) playCrackle(current);
      current.crackleTimer = window.setTimeout(schedule, 300 + Math.random() * 1200);
    };
    schedule();
  };

  const startEngine = (next: SoundSettings) => {
    if (engineRef.current) {
      applyMix(next, engineRef.current);
      setEnabled(true);
      return;
    }

    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;

    try {
      const context = new AudioCtor();
      const engine = buildEngine(context, next);
      engineRef.current = engine;
      setEnabled(true);

      void context
        .resume()
        .then(() => startCrackles(engine))
        .catch((error) => {
          console.error('Could not resume the sound studio:', error);
          const current = engineRef.current;
          if (current) {
            if (current.crackleTimer) clearTimeout(current.crackleTimer);
            void current.context.close();
            engineRef.current = null;
          }
          setEnabled(false);
        });
    } catch (error) {
      console.error('Could not start the sound studio:', error);
      setEnabled(false);
    }
  };

  const stopEngine = () => {
    const engine = engineRef.current;
    if (engine?.crackleTimer) clearTimeout(engine.crackleTimer);
    if (engine) void engine.context.close();
    engineRef.current = null;
    setEnabled(false);
  };

  const updateSettings = (next: SoundSettings) => {
    setSettings(next);
    settingsRef.current = next;
  };

  const handleChannel = (channel: SoundChannel, value: number) => {
    const next = {
      ...settingsRef.current,
      channels: { ...settingsRef.current.channels, [channel]: value },
      preset: 'custom',
    };
    updateSettings(next);

    if (engineRef.current) {
      applyMix(next, engineRef.current);
    } else if (value > 0) {
      void startEngine(next);
    }
  };

  const handleMaster = (value: number) => {
    const next = { ...settingsRef.current, master: value, preset: 'custom' };
    updateSettings(next);
    if (engineRef.current) applyMix(next, engineRef.current);
  };

  const handlePreset = (preset: SoundPreset) => {
    const next: SoundSettings = {
      master: preset.master,
      channels: { ...preset.channels },
      preset: preset.id,
    };
    updateSettings(next);

    if (engineRef.current) {
      applyMix(next, engineRef.current);
      setEnabled(true);
    } else {
      void startEngine(next);
    }
  };

  const toggle = () => {
    if (enabled) {
      stopEngine();
    } else {
      void startEngine(settingsRef.current);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={enabled ? 'Open Sound Studio, ambience on' : 'Open Sound Studio'}
        aria-expanded={open}
        className={`relative flex items-center justify-center rounded-lg p-2.5 transition ${
          enabled
            ? 'bg-[var(--accent)] text-white'
            : 'bg-[var(--surface-secondary)] text-[var(--foreground)] hover:bg-[var(--border)]'
        }`}
      >
        <WavesIcon size={20} />
        {enabled && (
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-white" />
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Sound Studio"
            className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)]">
                  Sound Studio
                </p>
                <h2 className="mt-1 text-xl font-black text-[var(--foreground)]">Build your room tone</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Sound Studio"
                className="rounded-lg p-1 text-[var(--foreground)] opacity-50 transition hover:opacity-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={toggle}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                enabled
                  ? 'bg-[var(--foreground)] text-[var(--surface)]'
                  : 'bg-[var(--accent)] text-white shadow-lg'
              }`}
            >
              {enabled ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {enabled ? 'Stop ambience' : 'Start ambience'}
            </button>

            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--foreground)]">
                <label htmlFor="sound-master">Master volume</label>
                <span className="opacity-50">{Math.round(settings.master * 100)}%</span>
              </div>
              <input
                id="sound-master"
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.master}
                onChange={(event) => handleMaster(Number(event.target.value))}
                className="mt-2 w-full"
                style={{ accentColor: 'var(--accent)' }}
              />
            </div>

            <div className="mt-5 space-y-4">
              {SOUND_CHANNELS.map((channel) => {
                const Icon = CHANNEL_ICONS[channel.id];
                const value = settings.channels[channel.id];
                return (
                  <div key={channel.id}>
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--foreground)]">
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-[var(--accent)]" />
                        {channel.label}
                      </span>
                      <span className="opacity-50">{Math.round(value * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={value}
                      aria-label={`${channel.label} volume`}
                      onChange={(event) => handleChannel(channel.id, Number(event.target.value))}
                      className="mt-2 w-full"
                      style={{ accentColor: 'var(--accent)' }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--foreground)] opacity-50">
                Presets
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SOUND_PRESETS.map((preset) => {
                  const active = enabled && settings.preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePreset(preset)}
                      aria-pressed={active}
                      className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--surface-secondary)] text-[var(--foreground)] opacity-70 hover:opacity-100'
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-[var(--foreground)] opacity-40">
              Synthesized locally. No audio files, no network, no attention tracking.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
