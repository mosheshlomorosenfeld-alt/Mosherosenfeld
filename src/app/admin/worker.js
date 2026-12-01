const DEFAULT_SITE = {
  announceText: 'Mind Games is out now.',
  announceCta: 'Listen',
  heroFlag: 'New single, out now',
  heroTitleTop: 'Mind',
  heroTitleBottom: 'Games',
  heroLede:
    'Singer, songwriter and producer in New Jersey. Pop hooks, club low-end, and choruses written for a room full of people.',
  heroFine: '3:18 · written, sung and produced by Moshe Rosenfeld',
  heroBased: 'New Jersey',
  heroStudio: 'Rosenfeld Productions',
  heroLatest: 'Mind Games, 2026',
  heroCoverUrl: '',
  heroCaption: 'Cover art for the new single. Every sleeve on this page is drawn, not photographed.',
  spotifyUrl: 'https://open.spotify.com/artist/7C4BuhRVy6n4LDnGTIMFfJ',
  appleUrl: 'https://music.apple.com/us/artist/moshe/1864239382',
  amazonUrl: 'https://music.amazon.com/search/MosheRosenfeld',
  instagramHandle: 'moshe_rosenfeld19',
  studioInstagramHandle: 'rosenfeld_productions',
  tiktokHandle: 'moshe_rosenfeld19',
  bookingEmail: 'booking.mosherosenfeld@gmail.com',
  musicNote: 'Three singles, all written and recorded at Rosenfeld Productions.',
  releases: [
    {
      id: 'mind-games',
      title: 'Mind Games',
      year: '2026',
      credit: 'Cinematic electronic pop. Production, songwriting, vocals.',
      style: 'mind',
    },
    {
      id: 'hope-in-you',
      title: 'Hope in You',
      year: '2025',
      credit: 'Uplifting pop anthem. Production and vocals.',
      style: 'hope',
    },
    {
      id: 'remember-the-fun',
      title: 'Remember the Fun',
      year: '2025',
      credit: 'Warm nostalgic pop. Songwriting and vocals.',
      style: 'fun',
    },
  ],
  merchTitle: 'Wear the music',
  merchBody: 'Tees, hoodies and more from the official Moshe Rosenfeld merch line.',
  merchNote: 'The store opens with the next drop. Join the list and you get first pick.',
  merchUrl: '',
  liveNote: 'Concerts, community events and simchas.',
  liveEmpty: 'No public dates announced yet. New shows go up on Instagram first.',
  shows: [],
  studioLede:
    'I write, sing and produce modern Jewish pop, EDM and rave records out of Rosenfeld Productions in New Jersey. Through Rosenfeld Productions I help other artists and events sound like that too, in the room or remotely.',
  aboutLede:
    'Moshe Rosenfeld makes emotionally direct music: modern Jewish pop, EDM and rave records meant to live beyond the first listen.',
  aboutP1:
    'He writes, sings and records out of Rosenfeld Productions in New Jersey, and sang with the Yeshiva Boys Choir. Through Rosenfeld Productions he produces for other artists, and for concerts, weddings and bar mitzvahs.',
  aboutP2:
    'Every record starts the same way — a voice memo, a piano, one line that won’t leave. Everything after that is arrangement, editing and a lot of listening.',
  aboutSign: 'Moshe',
  contactTitle: 'Tell me what you’re making',
  contactLede:
    'A song idea, a half-finished session, a feature, a show or a simcha. Say where it is now and where you want it to go, and I’ll reply with next steps and dates.',
  creditsTitle: 'Credits',
  creditsNote: 'Production, songwriting, vocal and engineering credits.',
  credits: [],
  seasonThemesEnabled: false,
  seasonTheme: 'default',
  bandsintownArtist: 'Moshe Rosenfeld',
};

const SESSION_COOKIE = 'mr_owner_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

let schemaReady = false;

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.exec(`
    CREATE TABLE IF NOT EXISTS site_content (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS owner_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      content_type TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  schemaReady = true;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: fromHex(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getCookie(request, name) {
  const raw = request.headers.get('cookie');
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

function sessionCookieHeader(token, request, maxAge = SESSION_TTL_SECONDS) {
  const isHttps = new URL(request.url).protocol === 'https:';
  return [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
    isHttps ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ');
}

async function getAuthenticatedUser(request, db) {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const now = Math.floor(Date.now() / 1000);
  const row = await db
    .prepare('SELECT username, expires_at FROM sessions WHERE token = ?')
    .bind(token)
    .first();
  if (!row || row.expires_at < now) {
    if (row) await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return null;
  }
  return row.username;
}

function sanitizeString(val, fallback, maxLen = 2000) {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function sanitizeUrl(val, fallback) {
  if (typeof val !== 'string') return fallback;
  const s = val.trim().slice(0, 500);
  if (!s) return '';
  if (/^https?:\/\//i.test(s) || s.startsWith('/')) return s;
  return fallback;
}

function mergeSiteContent(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE;
  const r = raw;
  const releasesRaw = Array.isArray(r.releases) ? r.releases : DEFAULT_SITE.releases;
  const releases = releasesRaw
    .slice(0, 12)
    .filter((item) => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const style = item.style === 'hope' || item.style === 'fun' ? item.style : 'mind';
      return {
        id: sanitizeString(item.id, `release-${idx + 1}`, 80),
        title: sanitizeString(item.title, 'Untitled', 120),
        year: sanitizeString(item.year, '2026', 16),
        credit: sanitizeString(item.credit, '', 300),
        fullCredits: sanitizeString(item.fullCredits, '', 1200),
        coverUrl: sanitizeUrl(item.coverUrl, ''),
        style,
        spotify: sanitizeUrl(item.spotify, ''),
        apple: sanitizeUrl(item.apple, ''),
        amazon: sanitizeUrl(item.amazon, ''),
      };
    });

  const creditsRaw = Array.isArray(r.credits) ? r.credits : [];
  const credits = creditsRaw
    .slice(0, 60)
    .filter((item) => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      role: sanitizeString(item.role, '', 120),
      project: sanitizeString(item.project, '', 160),
      artist: sanitizeString(item.artist, '', 140),
      year: sanitizeString(item.year, '', 16),
      notes: sanitizeString(item.notes, '', 300),
    }))
    .filter((c) => c.project || c.role || c.artist);

  const showsRaw = Array.isArray(r.shows) ? r.shows : [];
  const shows = showsRaw
    .slice(0, 24)
    .filter((item) => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      date: sanitizeString(item.date, '', 60),
      venue: sanitizeString(item.venue, '', 140),
      city: sanitizeString(item.city, '', 120),
      tickets: sanitizeUrl(item.tickets, ''),
    }))
    .filter((s) => s.date || s.venue);

  return {
    announceText: sanitizeString(r.announceText, DEFAULT_SITE.announceText, 160),
    announceCta: sanitizeString(r.announceCta, DEFAULT_SITE.announceCta, 40),
    heroFlag: sanitizeString(r.heroFlag, DEFAULT_SITE.heroFlag, 80),
    heroTitleTop: sanitizeString(r.heroTitleTop, DEFAULT_SITE.heroTitleTop, 60),
    heroTitleBottom: sanitizeString(r.heroTitleBottom, DEFAULT_SITE.heroTitleBottom, 60),
    heroLede: sanitizeString(r.heroLede, DEFAULT_SITE.heroLede, 400),
    heroFine: sanitizeString(r.heroFine, DEFAULT_SITE.heroFine, 160),
    heroBased: sanitizeString(r.heroBased, DEFAULT_SITE.heroBased, 80),
    heroStudio: sanitizeString(r.heroStudio, DEFAULT_SITE.heroStudio, 80),
    heroLatest: sanitizeString(r.heroLatest, DEFAULT_SITE.heroLatest, 80),
    heroCoverUrl: sanitizeUrl(r.heroCoverUrl, DEFAULT_SITE.heroCoverUrl),
    heroCaption: sanitizeString(r.heroCaption, DEFAULT_SITE.heroCaption, 220),
    spotifyUrl: sanitizeUrl(r.spotifyUrl, DEFAULT_SITE.spotifyUrl) || DEFAULT_SITE.spotifyUrl,
    appleUrl: sanitizeUrl(r.appleUrl, DEFAULT_SITE.appleUrl) || DEFAULT_SITE.appleUrl,
    amazonUrl: sanitizeUrl(r.amazonUrl, DEFAULT_SITE.amazonUrl) || DEFAULT_SITE.amazonUrl,
    instagramHandle: sanitizeString(r.instagramHandle, DEFAULT_SITE.instagramHandle, 60).replace(/^@/, ''),
    studioInstagramHandle: sanitizeString(r.studioInstagramHandle, DEFAULT_SITE.studioInstagramHandle, 60).replace(/^@/, ''),
    tiktokHandle: sanitizeString(r.tiktokHandle, DEFAULT_SITE.tiktokHandle, 60).replace(/^@/, ''),
    bookingEmail: sanitizeString(r.bookingEmail, DEFAULT_SITE.bookingEmail, 140),
    musicNote: sanitizeString(r.musicNote, DEFAULT_SITE.musicNote, 240),
    releases: releases.length ? releases : DEFAULT_SITE.releases,
    merchTitle: sanitizeString(r.merchTitle, DEFAULT_SITE.merchTitle, 100),
    merchBody: sanitizeString(r.merchBody, DEFAULT_SITE.merchBody, 280),
    merchNote: sanitizeString(r.merchNote, DEFAULT_SITE.merchNote, 280),
    merchUrl: sanitizeUrl(r.merchUrl, DEFAULT_SITE.merchUrl),
    liveNote: sanitizeString(r.liveNote, DEFAULT_SITE.liveNote, 200),
    liveEmpty: sanitizeString(r.liveEmpty, DEFAULT_SITE.liveEmpty, 240),
    shows,
    studioLede: sanitizeString(r.studioLede, DEFAULT_SITE.studioLede, 600),
    aboutLede: sanitizeString(r.aboutLede, DEFAULT_SITE.aboutLede, 400),
    aboutP1: sanitizeString(r.aboutP1, DEFAULT_SITE.aboutP1, 800),
    aboutP2: sanitizeString(r.aboutP2, DEFAULT_SITE.aboutP2, 800),
    aboutSign: sanitizeString(r.aboutSign, DEFAULT_SITE.aboutSign, 60),
    contactTitle: sanitizeString(r.contactTitle, DEFAULT_SITE.contactTitle, 120),
    contactLede: sanitizeString(r.contactLede, DEFAULT_SITE.contactLede, 400),
    creditsTitle: sanitizeString(r.creditsTitle, DEFAULT_SITE.creditsTitle, 100),
    creditsNote: sanitizeString(r.creditsNote, DEFAULT_SITE.creditsNote, 240),
    credits,
    seasonThemesEnabled: Boolean(r.seasonThemesEnabled),
    seasonTheme: ['default', 'spring', 'summer', 'autumn', 'winter', 'chanukah', 'high-holidays'].includes(r.seasonTheme)
      ? r.seasonTheme
      : DEFAULT_SITE.seasonTheme,
    bandsintownArtist: sanitizeString(r.bandsintownArtist, DEFAULT_SITE.bandsintownArtist, 120),
  };
}

async function readSite(db) {
  const row = await db
    .prepare('SELECT data, updated_at FROM site_content WHERE id = 1')
    .first();
  if (!row) return { site: DEFAULT_SITE, updatedAt: null };
  try {
    return { site: mergeSiteContent(JSON.parse(row.data)), updatedAt: row.updated_at };
  } catch {
    return { site: DEFAULT_SITE, updatedAt: null };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith('/api/')) {
      try {
        await ensureSchema(env.DB);
      } catch (err) {
        return json({ error: 'Database unavailable', detail: String(err) }, 500);
      }

      if (pathname === '/api/site' && request.method === 'GET') {
        const result = await readSite(env.DB);
        return json(result);
      }

      if (pathname === '/api/auth/status' && request.method === 'GET') {
        const owner = await env.DB.prepare('SELECT username FROM owner_auth WHERE id = 1').first();
        const user = owner ? await getAuthenticatedUser(request, env.DB) : null;
        return json({
          hasOwner: Boolean(owner),
          authenticated: Boolean(user),
          username: user || undefined,
        });
      }

      if (pathname === '/api/auth/setup' && request.method === 'POST') {
        const existing = await env.DB.prepare('SELECT id FROM owner_auth WHERE id = 1').first();
        if (existing) {
          return json({ error: 'Owner login is already set up. Sign in instead.' }, 409);
        }
        const body = await request.json().catch(() => null);
        const username = sanitizeString(body?.username, '', 48).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';
        if (username.length < 2) {
          return json({ error: 'Pick a username (at least 2 characters).' }, 400);
        }
        if (password.length < 6) {
          return json({ error: 'Password must be at least 6 characters.' }, 400);
        }
        const salt = randomHex(16);
        const hash = await hashPassword(password, salt);
        await env.DB.prepare(
          'INSERT INTO owner_auth (id, username, password_hash, salt, created_at) VALUES (1, ?, ?, ?, ?)',
        )
          .bind(username, hash, salt, new Date().toISOString())
          .run();

        const token = randomHex(32);
        const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
        await env.DB.prepare('INSERT INTO sessions (token, username, expires_at) VALUES (?, ?, ?)')
          .bind(token, username, expiresAt)
          .run();

        return json({ ok: true, username }, 201, {
          'set-cookie': sessionCookieHeader(token, request),
        });
      }

      if (pathname === '/api/auth/login' && request.method === 'POST') {
        const owner = await env.DB.prepare('SELECT username, password_hash, salt FROM owner_auth WHERE id = 1').first();
        if (!owner) {
          return json({ error: 'No owner login created yet.' }, 404);
        }
        const body = await request.json().catch(() => null);
        const username = sanitizeString(body?.username, '', 48).toLowerCase();
        const password = typeof body?.password === 'string' ? body.password : '';
        const computed = await hashPassword(password, owner.salt);
        if (username !== owner.username || !timingSafeEqual(computed, owner.password_hash)) {
          return json({ error: 'Wrong username or password.' }, 401);
        }

        const token = randomHex(32);
        const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
        await env.DB.prepare('INSERT INTO sessions (token, username, expires_at) VALUES (?, ?, ?)')
          .bind(token, owner.username, expiresAt)
          .run();

        return json({ ok: true, username: owner.username }, 200, {
          'set-cookie': sessionCookieHeader(token, request),
        });
      }

      if (pathname === '/api/auth/logout' && request.method === 'POST') {
        const token = getCookie(request, SESSION_COOKIE);
        if (token) {
          await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
        }
        return json({ ok: true }, 200, {
          'set-cookie': sessionCookieHeader('', request, 0),
        });
      }

      if (pathname === '/api/auth/password' && request.method === 'POST') {
        const user = await getAuthenticatedUser(request, env.DB);
        if (!user) return json({ error: 'Sign in first.' }, 401);

        const body = await request.json().catch(() => null);
        const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
        const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
        if (newPassword.length < 6) {
          return json({ error: 'New password must be at least 6 characters.' }, 400);
        }
        const owner = await env.DB.prepare('SELECT password_hash, salt FROM owner_auth WHERE id = 1').first();
        if (!owner) return json({ error: 'Owner record missing.' }, 404);
        const check = await hashPassword(currentPassword, owner.salt);
        if (!timingSafeEqual(check, owner.password_hash)) {
          return json({ error: 'Current password is incorrect.' }, 401);
        }

        const nextSalt = randomHex(16);
        const nextHash = await hashPassword(newPassword, nextSalt);
        await env.DB.prepare('UPDATE owner_auth SET password_hash = ?, salt = ? WHERE id = 1')
          .bind(nextHash, nextSalt)
          .run();

        return json({ ok: true });
      }

      if (pathname === '/api/site' && request.method === 'PUT') {
        const user = await getAuthenticatedUser(request, env.DB);
        if (!user) return json({ error: 'Unauthorized. Please sign in.' }, 401);

        const body = await request.json().catch(() => null);
        if (!body || typeof body !== 'object') {
          return json({ error: 'Invalid site payload.' }, 400);
        }
        const merged = mergeSiteContent(body);
        const now = new Date().toISOString();
        await env.DB.prepare(
          'INSERT INTO site_content (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at',
        )
          .bind(JSON.stringify(merged), now)
          .run();

        return json({ ok: true, site: merged, updatedAt: now });
      }

      if (pathname === '/api/bandsintown' && request.method === 'GET') {
        const apiKey = typeof env.BANDSINTOWN_API_KEY === 'string' ? env.BANDSINTOWN_API_KEY.trim() : '';
        const { site } = await readSite(env.DB);
        const artist = site.bandsintownArtist || DEFAULT_SITE.bandsintownArtist;
        if (!apiKey) {
          return json({ configured: false, artist, events: [] });
        }
        try {
          const endpoint = `https://rest.bandsintown.com/artists/${encodeURIComponent(artist)}/events?app_id=${encodeURIComponent(apiKey)}&date=upcoming`;
          const res = await fetch(endpoint, {
            headers: { accept: 'application/json' },
          });
          if (!res.ok) {
            return json({ configured: true, artist, events: [], error: `Bandsintown returned ${res.status}` });
          }
          const raw = await res.json().catch(() => []);
          const list = Array.isArray(raw) ? raw : [];
          const events = list.slice(0, 24).map((ev) => {
            const dt = ev && ev.datetime ? new Date(ev.datetime) : null;
            const dateStr =
              dt && !Number.isNaN(dt.getTime())
                ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : String(ev?.datetime || '');
            const venueName = ev?.venue?.name || 'TBA';
            const cityParts = [ev?.venue?.city, ev?.venue?.region, ev?.venue?.country].filter(Boolean);
            const ticketOffer = Array.isArray(ev?.offers)
              ? ev.offers.find((o) => o && o.url && o.status === 'available') || ev.offers[0]
              : null;
            return {
              date: dateStr,
              venue: String(venueName),
              city: cityParts.join(', '),
              tickets: sanitizeUrl(ticketOffer?.url || ev?.url || '', ''),
            };
          });
          return json({ configured: true, artist, events });
        } catch (err) {
          return json({ configured: true, artist, events: [], error: String(err) });
        }
      }

      if (pathname === '/api/upload' && request.method === 'POST') {
        const user = await getAuthenticatedUser(request, env.DB);
        if (!user) return json({ error: 'Unauthorized. Please sign in.' }, 401);

        const body = await request.json().catch(() => null);
        const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';
        const match = /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
        if (!match) {
          return json({ error: 'Upload a valid JPG, PNG, WebP, or GIF image.' }, 400);
        }
        const contentType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
        const base64Data = match[2];
        if (base64Data.length > 900000) {
          return json({ error: 'Image is too large after compression. Try a smaller image.' }, 413);
        }

        const id = randomHex(12);
        await env.DB.prepare(
          'INSERT INTO media (id, content_type, data, created_at) VALUES (?, ?, ?, ?)',
        )
          .bind(id, contentType, base64Data, new Date().toISOString())
          .run();

        return json({ ok: true, id, url: `/api/media/${id}` }, 201);
      }

      if (pathname.startsWith('/api/media/') && request.method === 'GET') {
        const id = pathname.slice('/api/media/'.length).replace(/[^a-f0-9]/gi, '');
        if (!id) return new Response('Not found', { status: 404 });
        const row = await env.DB.prepare('SELECT content_type, data FROM media WHERE id = ?')
          .bind(id)
          .first();
        if (!row) return new Response('Not found', { status: 404 });
        const bin = atob(row.data);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, {
          status: 200,
          headers: {
            'content-type': row.content_type,
            'cache-control': 'public, max-age=31536000, immutable',
          },
        });
      }

      return json({ error: 'Not found' }, 404);
    }

    if (pathname === '/admin' || pathname === '/admin/') {
      const adminUrl = new URL('/admin.html', request.url);
      return env.ASSETS.fetch(new Request(adminUrl.toString(), { method: 'GET', headers: request.headers }));
    }

    return env.ASSETS.fetch(request);
  },
};
