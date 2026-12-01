'use client';

import { tracks } from '../data/catalog';
import { useAudio } from './AudioProvider';
import { Placeholder } from './Placeholder';

export function ReleaseList() {
  const { index, playing, toggle } = useAudio();
  return (
    <ol className="release-rows">
      {tracks.map((t, i) => {
        const live = playing && i === index;
        return (
          <li key={t.id} id={t.id} className="release-row">
            <button className="release-cover" onClick={() => toggle(i)} aria-label={live ? `Pause ${t.title}` : `Play ${t.title}`}>
              <img src={t.artwork} alt="" loading="lazy" />
              <span className="release-play">
                <span className={`play-glyph ${live ? 'is-playing' : ''}`} aria-hidden="true" />
              </span>
            </button>
            <div className="release-body">
              <h2>{t.title}</h2>
              <p className="release-meta">
                Single, {t.year}. {t.mood}. {t.duration.replace(/^0/, '')}.
              </p>
              <dl className="release-facts">
                <div>
                  <dt>Moshe’s role</dt>
                  <dd>{t.roles.join(', ')}</dd>
                </div>
                <div>
                  <dt>Credits</dt>
                  <dd>{t.credits.join('. ')}</dd>
                </div>
              </dl>
              <p className="release-links">
                <a href={t.links.spotify} target="_blank" rel="noreferrer">Spotify</a>
                <a href={t.links.apple} target="_blank" rel="noreferrer">Apple Music</a>
                <a href={t.links.amazon} target="_blank" rel="noreferrer">Amazon Music</a>
              </p>
              <Placeholder label="Lyrics or story behind the song" hint="Two or three sentences fans will screenshot." />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
