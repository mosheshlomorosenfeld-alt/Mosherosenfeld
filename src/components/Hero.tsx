'use client';

import { useEffect, useRef } from 'react';
import { useAudio } from './AudioProvider';
import { tracks } from '../data/catalog';
import { site } from '../data/site';

const REST = { wght: 560, opsz: 96 };
const PEAK = { wght: 900, opsz: 11 };
const START = { wght: 400, opsz: 96 };

export const featuredIndex = Math.max(
  0,
  tracks.findIndex((t) => t.id === site.featuredTrack),
);

export function Hero() {
  const { playing, toggle, index, level } = useAudio();
  const letters = useRef<HTMLSpanElement[]>([]);
  const t = tracks[featuredIndex];
  const photo = site.heroPhoto ? `${process.env.NEXT_PUBLIC_BASE_PATH}/${site.heroPhoto}` : t.artwork;
  const isFeaturedPlaying = playing && index === featuredIndex;

  useEffect(() => {
    const els = letters.current.filter(Boolean);
    const n = els.length;
    const set = (el: HTMLSpanElement, wght: number, opsz: number) => {
      el.style.fontVariationSettings = `'wght' ${wght.toFixed(0)}, 'opsz' ${opsz.toFixed(1)}`;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => set(el, REST.wght, REST.opsz));
      return;
    }
    const born = performance.now();
    const ease = (x: number) => 1 - Math.pow(1 - x, 4);
    let raf = 0;
    const frame = (now: number) => {
      els.forEach((el, k) => {
        const intro = ease(Math.min(1, Math.max(0, (now - born - 300 - k * 60) / 1100)));
        const e = level(k, n);
        set(
          el,
          START.wght + (REST.wght - START.wght) * intro + (PEAK.wght - REST.wght) * e,
          REST.opsz + (PEAK.opsz - REST.opsz) * e,
        );
        el.style.opacity = String(intro);
        el.style.transform = `translateY(${(1 - intro) * 0.12}em)`;
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [level]);

  let k = 0;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-photo" aria-hidden="true">
        <img src={photo} alt="" />
      </div>

      <div className="hero-copy">
        <p className="hero-kicker">New single, out now</p>
        <h1 id="hero-title" className="hero-title" aria-label={t.title}>
          {t.title.split(' ').map((word, w) => (
            <span className="hero-word" key={w} aria-hidden="true">
              {word.split('').map((ch) => {
                const i = k++;
                return (
                  <span
                    key={i}
                    className="hero-letter"
                    ref={(el) => {
                      if (el) letters.current[i] = el;
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>
        <div className="hero-actions">
          <button
            className="btn btn-cobalt"
            onClick={() => toggle(featuredIndex)}
            aria-pressed={isFeaturedPlaying}
          >
            <span className={`play-glyph ${isFeaturedPlaying ? 'is-playing' : ''}`} aria-hidden="true" />
            {isFeaturedPlaying ? 'Pause' : 'Play here'}
          </button>
          <a className="btn btn-glass" href={t.links.spotify} target="_blank" rel="noreferrer">
            Spotify
          </a>
          <a className="btn btn-glass" href={t.links.apple} target="_blank" rel="noreferrer">
            Apple Music
          </a>
          <a className="btn btn-glass" href={t.links.amazon} target="_blank" rel="noreferrer">
            Amazon Music
          </a>
        </div>
      </div>
    </section>
  );
}
