'use client';

import { useAudio } from './AudioProvider';
import { tracks } from '../data/catalog';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function AudioPlayer() {
  const { index, playing, progress, elapsed, toggle, next, seek } = useAudio();
  const t = tracks[index];
  return (
    <div className="player" role="region" aria-label="Now playing">
      <button className="player-btn" onClick={() => toggle()} aria-label={playing ? 'Pause' : 'Play'}>
        <span className={`play-glyph ${playing ? 'is-playing' : ''}`} aria-hidden="true" />
      </button>
      <div className="player-meta">
        <span className="player-title">{t.title}</span>
        <span className="player-mood">{t.mood}</span>
      </div>
      <div className="player-track">
        <span className="player-time">{fmt(elapsed)}</span>
        <input
          aria-label={`Seek within ${t.title}`}
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={progress}
          onChange={(e) => seek(+e.target.value)}
          style={{ ['--p' as string]: `${progress}%` }}
        />
        <span className="player-time">{t.duration.replace(/^0/, '')}</span>
      </div>
      <button className="player-next" onClick={next}>
        Next track
      </button>
    </div>
  );
}
