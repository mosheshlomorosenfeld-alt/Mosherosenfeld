'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { tracks } from '../data/catalog';

type AudioState = {
  index: number;
  playing: boolean;
  progress: number;
  elapsed: number;
  /** Play a track by index, or toggle the current one when no index (or the same index) is given. */
  toggle: (i?: number) => void;
  next: () => void;
  seek: (percent: number) => void;
  /** Returns a 0–1 energy value for band k of n. Read every animation frame. */
  level: (k: number, n: number) => number;
};

const AudioCtx = createContext<AudioState | null>(null);

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}

const BPM = 124;

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const playingRef = useRef(false);
  const gain = useRef(0);
  const lastFrame = useRef(0);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    const a = new Audio(tracks[index].audio);
    a.preload = 'none';
    a.volume = 0.8;
    audio.current = a;
    const tick = () => {
      setElapsed(a.currentTime);
      setProgress(a.duration ? (100 * a.currentTime) / a.duration : 0);
    };
    const ended = () => setIndex((x) => (x + 1) % tracks.length);
    a.addEventListener('timeupdate', tick);
    a.addEventListener('ended', ended);
    if (playingRef.current) a.play().catch(() => setPlaying(false));
    return () => {
      a.pause();
      a.removeEventListener('timeupdate', tick);
      a.removeEventListener('ended', ended);
    };
  }, [index]);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    if (playing) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [playing]);

  const toggle = useCallback(
    (i?: number) => {
      if (i === undefined || i === index) {
        setPlaying((p) => !p);
        return;
      }
      setProgress(0);
      setElapsed(0);
      setIndex(i);
      setPlaying(true);
    },
    [index],
  );

  const next = useCallback(() => {
    setProgress(0);
    setElapsed(0);
    setIndex((x) => (x + 1) % tracks.length);
  }, []);

  const seek = useCallback((percent: number) => {
    const a = audio.current;
    if (a && a.duration) a.currentTime = (a.duration * percent) / 100;
  }, []);

  // A beat-locked envelope driven by the track's playhead. Cross-origin audio can't be
  // analysed without CORS, so the motion follows tempo and position instead of raw FFT data.
  const level = useCallback((k: number, n: number) => {
    const now = performance.now();
    if (now !== lastFrame.current) {
      const target = playingRef.current ? 1 : 0;
      gain.current += (target - gain.current) * 0.06;
      lastFrame.current = now;
    }
    if (gain.current < 0.001) return 0;
    const t = audio.current?.currentTime ?? 0;
    const beat = (t * BPM) / 60;
    const phase = beat % 1;
    const pos = n > 1 ? k / (n - 1) : 0;
    const kick = Math.exp(-phase * 5.5) * (1 - pos * 0.55);
    const offbeat = Math.exp(-((phase + 0.5) % 1) * 9) * pos * 0.6;
    const sway = Math.sin(beat * Math.PI * 0.5 + k * 0.85) * 0.5 + 0.5;
    const bar = Math.floor(beat / 4) % 2 ? 1 : 0.8;
    return Math.min(1, (kick * 0.65 + offbeat + sway * 0.3) * bar * gain.current);
  }, []);

  return (
    <AudioCtx.Provider value={{ index, playing, progress, elapsed, toggle, next, seek, level }}>
      {children}
    </AudioCtx.Provider>
  );
}
