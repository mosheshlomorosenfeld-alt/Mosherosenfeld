import { site, instagramUrl } from '../data/site';

/** Every Instagram account in site.ts, as @handle links. */
export function InstagramHandles({ className = '' }: { className?: string }) {
  return (
    <ul className={`ig-handles ${className}`}>
      {site.instagramAccounts.map((a) => (
        <li key={a.handle}>
          <a href={instagramUrl(a.handle)} target="_blank" rel="noreferrer">
            <svg className="ig-icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
            </svg>
            <span className="ig-handle">@{a.handle}</span>
            {site.instagramAccounts.length > 1 && <span className="ig-label">{a.label}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
