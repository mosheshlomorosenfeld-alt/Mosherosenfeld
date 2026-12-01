'use client';

import { useEffect, useRef } from 'react';
import { site } from '../data/site';

const SRC = 'https://widgetv3.bandsintown.com/main.min.js';

/**
 * Bandsintown's official events widget, styled to match the site. The script scans the page
 * for `.bit-widget-initializer` links, so it is re-added on each mount to pick up client-side
 * page changes.
 */
export function Bandsintown({ limit = 15 }: { limit?: number }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!site.bandsintown || !host.current) return;
    document.querySelectorAll(`script[src="${SRC}"]`).forEach((s) => s.remove());
    const s = document.createElement('script');
    s.src = SRC;
    s.charset = 'utf-8';
    s.async = true;
    document.body.appendChild(s);
  }, []);

  if (!site.bandsintown) return null;

  return (
    <div className="bit" ref={host}>
      <a
        className="bit-widget-initializer"
        data-artist-name={site.bandsintown}
        data-display-limit={String(limit)}
        data-display-local-dates="false"
        data-display-past-dates="false"
        data-auto-style="false"
        data-text-color="#12244D"
        data-link-color="#D7263D"
        data-link-text-color="#FFFFFF"
        data-background-color="rgba(0,0,0,0)"
        data-separator-color="rgba(18,36,77,0.18)"
        data-popup-background-color="#F6FAFE"
        data-font="Instrument Sans Variable"
        data-display-logo="false"
        data-display-play-my-city="true"
        data-display-track-button="true"
        data-display-lineup="false"
        data-language="en"
      />
    </div>
  );
}
