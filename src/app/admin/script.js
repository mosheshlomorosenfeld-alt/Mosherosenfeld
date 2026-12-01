/* Moshe Rosenfeld — site behaviour
   One small script: audio playback + player, the signup, and the booking form.
   No frameworks, no build step. */

(function () {
  'use strict';

  /* Audio: the three local files in /audio are rough instrumental beds so the player
     works end to end. Swap in the real masters with the same file names. */
  var TRACKS = [
    { title: 'Mind Games', duration: '0:11', src: 'audio/mind-games.mp3' },
    { title: 'Hope in You', duration: '0:12', src: 'audio/hope-in-you.mp3' },
    { title: 'Remember the Fun', duration: '0:14', src: 'audio/remember-the-fun.mp3' }
  ];

  var player = document.querySelector('.player');
  var playerBtn = document.querySelector('.player-btn');
  var titleEl = document.querySelector('.player-title');
  var subEl = document.querySelector('.player-sub');
  var range = document.querySelector('.player-range');
  var elapsedEl = document.querySelector('.player-time');
  var durationEl = document.querySelector('.player-duration');
  var nextBtn = document.querySelector('.player-next');
  var playButtons = Array.prototype.slice.call(document.querySelectorAll('[data-play]'));
  var covers = Array.prototype.slice.call(document.querySelectorAll('.release'));
  var heroBtn = document.querySelector('.hero-actions [data-play="0"]');
  var heroLabel = heroBtn ? heroBtn.querySelector('.btn-label') : null;

  var audio = new Audio();
  audio.preload = 'none';
  audio.volume = 0.8;

  var index = 0;
  var playing = false;
  var loadCancelled = false;

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function setStatus(message, isError) {
    subEl.textContent = message;
    subEl.classList.toggle('is-error', !!isError);
  }

  function paint() {
    player.classList.toggle('is-playing', playing);
    playerBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    titleEl.textContent = TRACKS[index].title;
    durationEl.textContent = TRACKS[index].duration;
    if (!subEl.dataset.locked) {
      setStatus(playing ? 'Now playing' : 'Moshe Rosenfeld', false);
    }

    covers.forEach(function (li, i) {
      var on = i === index;
      li.classList.toggle('is-current', on);
      var cover = li.querySelector('.cover');
      if (cover) {
        cover.classList.toggle('is-playing', on && playing);
        cover.setAttribute('aria-label', (on && playing ? 'Pause ' : 'Play ') + TRACKS[i].title);
      }
    });

    playButtons.forEach(function (btn) {
      var on = Number(btn.dataset.play) === index;
      if (btn === heroBtn) {
        btn.setAttribute('aria-pressed', String(on && playing));
        if (heroLabel) heroLabel.textContent = on && playing ? 'Pause' : 'Play here';
      }
    });

    try {
      localStorage.setItem('mr-last-track', String(index));
    } catch (e) { /* private mode */ }
  }

  function load(i, autoplay) {
    index = i;
    loadCancelled = false;
    audio.src = TRACKS[i].src;
    audio.load();
    range.value = 0;
    range.style.setProperty('--p', '0%');
    elapsedEl.textContent = '0:00';
    paint();

    if (autoplay) {
      subEl.dataset.locked = '1';
      setStatus('Loading audio…', false);
      var attempt = audio.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(function () {
          if (loadCancelled) return;
          playing = false;
          delete subEl.dataset.locked;
          setStatus('Tap play to hear this one', true);
          paint();
        });
      }
    }
  }

  function play() {
    if (!audio.src) {
      load(index, true);
      return;
    }
    subEl.dataset.locked = '1';
    setStatus('Loading audio…', false);
    var attempt = audio.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(function () {
        playing = false;
        delete subEl.dataset.locked;
        setStatus('Audio unavailable — open it on Spotify below', true);
        paint();
      });
    }
  }

  function pause() {
    audio.pause();
  }

  function toggleTrack(i) {
    if (i === index) {
      if (playing) pause();
      else play();
      return;
    }
    load(i, true);
  }

  playButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = Number(btn.dataset.play);
      if (btn.hasAttribute('data-play') && !btn.value && btn.dataset.play === '') i = index;
      toggleTrack(isNaN(i) ? index : i);
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      load((index + 1) % TRACKS.length, true);
    });
  }

  if (range) {
    range.addEventListener('input', function () {
      if (audio.duration) audio.currentTime = (audio.duration * Number(range.value)) / 100;
      range.style.setProperty('--p', range.value + '%');
    });
  }

  audio.addEventListener('play', function () {
    playing = true;
    paint();
    delete subEl.dataset.locked;
    setStatus('Now playing — ' + TRACKS[index].title, false);
  });
  audio.addEventListener('pause', function () {
    playing = false;
    delete subEl.dataset.locked;
    setStatus('Moshe Rosenfeld', false);
    paint();
  });
  audio.addEventListener('timeupdate', function () {
    var d = audio.duration;
    if (!d) return;
    var pct = (100 * audio.currentTime) / d;
    range.value = String(pct);
    range.style.setProperty('--p', pct + '%');
    elapsedEl.textContent = formatTime(audio.currentTime);
    durationEl.textContent = formatTime(d);
  });
  audio.addEventListener('ended', function () {
    load((index + 1) % TRACKS.length, true);
  });
  audio.addEventListener('error', function () {
    playing = false;
    delete subEl.dataset.locked;
    setStatus('Audio unavailable — open it on Spotify below', true);
    paint();
  });

  try {
    var saved = Number(localStorage.getItem('mr-last-track'));
    if (!isNaN(saved) && saved >= 0 && saved < TRACKS.length) index = saved;
  } catch (e) { /* ignore */ }

  audio.src = TRACKS[index].src;
  paint();

  /* ---------- signup ---------- */
  var join = document.querySelector('.join-form');
  if (join) {
    var joinStatus = document.querySelector('.join-status');
    join.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = join.querySelector('input[type="email"]');
      var value = (input.value || '').trim();
      if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        joinStatus.textContent = 'That email doesn’t look right — check it and try again.';
        joinStatus.className = 'join-status is-error';
        input.focus();
        return;
      }
      joinStatus.textContent = 'You’re on the list. Check ' + value + ' for a confirmation.';
      joinStatus.className = 'join-status is-ok';
      input.value = '';
      try { localStorage.setItem('mr-joined', value); } catch (e) { /* ignore */ }
    });
  }

  var bookingEmail = 'booking.mosherosenfeld@gmail.com';

  /* ---------- booking form ---------- */
  var form = document.querySelector('.form');
  if (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      var missing = [];

      if (!name) missing.push('your name');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push('a working email');
      if (!message) missing.push('a few words about the project');

      if (missing.length) {
        note.textContent = 'Still need ' + missing.join(', ') + '.';
        note.className = 'form-note is-error';
        form.reportValidity();
        return;
      }

      var kind = form.querySelector('input[name="kind"]:checked');
      var subject = 'Booking: ' + (kind ? kind.value : 'General') + (form.elements.project.value.trim() ? ' — ' + form.elements.project.value.trim() : '');
      var body = [
        'Name: ' + name,
        'Email: ' + email,
        'Looking for: ' + (kind ? kind.value : ''),
        'Project: ' + (form.elements.project.value.trim() || 'Not given'),
        'Timing: ' + (form.elements.when.value.trim() || 'Not given'),
        '',
        message
      ].join('\n');

      var mailLink = 'mailto:' + bookingEmail + '?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      note.innerHTML = 'Ready to send. <a href="' + mailLink + '">Open the email with these details</a> and press send.';
      note.className = 'form-note is-ok';
    });
  }

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- keep in-page links landing in the right place ---------- */
  function settleHash() {
    if (!location.hash) return;
    var target = document.querySelector(location.hash);
    if (!target) return;
    target.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(settleHash);
  }
  window.addEventListener('load', settleHash);

  /* ---------- live content from /api/site (edited via /admin) ---------- */
  function setText(selector, value) {
    if (typeof value !== 'string') return;
    var el = document.querySelector(selector);
    if (el) el.textContent = value;
  }

  function makeLink(href, label) {
    var a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noreferrer';
    a.textContent = label;
    return a;
  }

  function applySite(site) {
    if (!site || typeof site !== 'object') return;

    if (site.bookingEmail) bookingEmail = site.bookingEmail;
    var activeTheme = site.seasonThemesEnabled && site.seasonTheme ? site.seasonTheme : 'default';
    document.documentElement.setAttribute('data-theme', activeTheme);

    // Announcement bar
    setText('.announce span', site.announceText);
    setText('.announce u', site.announceCta);

    // Hero copy
    var flag = document.querySelector('.hero-flag');
    if (flag && site.heroFlag) {
      flag.innerHTML = '';
      var dot = document.createElement('span');
      dot.className = 'flag-dot';
      dot.setAttribute('aria-hidden', 'true');
      flag.appendChild(dot);
      flag.appendChild(document.createTextNode(site.heroFlag));
    }
    var h1 = document.getElementById('hero-title');
    if (h1 && (site.heroTitleTop || site.heroTitleBottom)) {
      h1.textContent = '';
      h1.appendChild(document.createTextNode((site.heroTitleTop || '') + ' '));
      var em = document.createElement('em');
      em.textContent = site.heroTitleBottom || '';
      h1.appendChild(em);
    }
    setText('.hero-lede', site.heroLede);
    setText('.hero-fine', site.heroFine);

    var facts = document.querySelectorAll('.hero-facts dd');
    if (facts[0] && site.heroBased) facts[0].textContent = site.heroBased;
    if (facts[1] && site.heroStudio) facts[1].textContent = site.heroStudio;
    if (facts[2] && site.heroLatest) facts[2].textContent = site.heroLatest;

    // Hero streaming links
    var heroLinks = document.querySelectorAll('.hero-actions a.btn-glass');
    if (heroLinks[0] && site.spotifyUrl) heroLinks[0].href = site.spotifyUrl;
    if (heroLinks[1] && site.appleUrl) heroLinks[1].href = site.appleUrl;
    if (heroLinks[2] && site.amazonUrl) heroLinks[2].href = site.amazonUrl;

    // Hero sleeve artwork & caption
    var sleeve = document.querySelector('.hero-sleeve .sleeve');
    if (sleeve) {
      var existingImg = sleeve.querySelector('.sleeve-img');
      if (site.heroCoverUrl) {
        if (!existingImg) {
          existingImg = document.createElement('img');
          existingImg.className = 'sleeve-img';
          existingImg.alt = (site.heroTitleTop || 'Album') + ' ' + (site.heroTitleBottom || 'cover');
          sleeve.appendChild(existingImg);
        }
        existingImg.src = site.heroCoverUrl;
      } else if (existingImg) {
        existingImg.remove();
      }
      var sleeveType = sleeve.querySelector('.sleeve-type');
      if (sleeveType && (site.heroTitleTop || site.heroTitleBottom)) {
        sleeveType.textContent = '';
        sleeveType.appendChild(document.createTextNode(site.heroTitleTop || ''));
        sleeveType.appendChild(document.createElement('br'));
        sleeveType.appendChild(document.createTextNode(site.heroTitleBottom || ''));
      }
    }
    setText('.hero-sleeve figcaption', site.heroCaption);

    // Music section
    setText('#music .head-note', site.musicNote);
    if (Array.isArray(site.releases) && site.releases.length) {
      var listEl = document.querySelector('.releases');
      if (listEl) {
        listEl.innerHTML = '';
        site.releases.forEach(function (rel, i) {
          var li = document.createElement('li');
          li.className = 'release' + (i === index ? ' is-current' : '');

          var styleClass = rel.style === 'hope' || rel.style === 'fun' ? rel.style : 'mind';
          var btn = document.createElement('button');
          btn.className = 'cover cover--' + styleClass + (rel.coverUrl ? ' has-img' : '');
          btn.type = 'button';
          var trackIdx = i < TRACKS.length ? i : 0;
          btn.dataset.play = String(trackIdx);
          btn.setAttribute('aria-label', 'Play ' + rel.title);
          btn.addEventListener('click', function () {
            if (trackIdx !== index) load(trackIdx, true);
            else if (playing) pause();
            else play();
          });

          if (rel.coverUrl) {
            var cImg = document.createElement('img');
            cImg.className = 'cover-img';
            cImg.src = rel.coverUrl;
            cImg.alt = (rel.title || 'Single') + ' album cover';
            btn.appendChild(cImg);
          }

          var typeSpan = document.createElement('span');
          typeSpan.className = 'cover-type';
          typeSpan.setAttribute('aria-hidden', 'true');
          var words = String(rel.title || '').split(' ');
          if (words.length > 1) {
            typeSpan.appendChild(document.createTextNode(words[0]));
            typeSpan.appendChild(document.createElement('br'));
            typeSpan.appendChild(document.createTextNode(words.slice(1).join(' ')));
          } else {
            typeSpan.textContent = rel.title || '';
          }

          var playSpan = document.createElement('span');
          playSpan.className = 'cover-play';
          playSpan.setAttribute('aria-hidden', 'true');
          var glyph = document.createElement('span');
          glyph.className = 'glyph';
          playSpan.appendChild(glyph);

          btn.appendChild(typeSpan);
          btn.appendChild(playSpan);
          li.appendChild(btn);

          var h3 = document.createElement('h3');
          h3.textContent = rel.title || '';
          li.appendChild(h3);

          var meta = document.createElement('p');
          meta.className = 'release-meta';
          meta.textContent = 'Single, ' + (rel.year || '2026');
          li.appendChild(meta);

          var credit = document.createElement('p');
          credit.className = 'release-credit';
          credit.textContent = rel.credit || '';
          li.appendChild(credit);

          if (rel.fullCredits) {
            var det = document.createElement('details');
            det.className = 'release-full-credits';
            var sum = document.createElement('summary');
            sum.textContent = 'Full credits';
            var bodyP = document.createElement('p');
            bodyP.textContent = rel.fullCredits;
            det.appendChild(sum);
            det.appendChild(bodyP);
            li.appendChild(det);
          }

          var links = document.createElement('p');
          links.className = 'release-links';
          links.appendChild(makeLink(rel.spotify || site.spotifyUrl, 'Spotify'));
          links.appendChild(document.createTextNode(' '));
          links.appendChild(makeLink(rel.apple || site.appleUrl, 'Apple Music'));
          links.appendChild(document.createTextNode(' '));
          links.appendChild(makeLink(rel.amazon || site.amazonUrl, 'Amazon'));
          li.appendChild(links);

          listEl.appendChild(li);
        });
        covers = Array.prototype.slice.call(listEl.querySelectorAll('.release'));
        paint();
      }
    }

    // Credits & Liner Notes section
    var creditsSection = document.getElementById('credits');
    if (creditsSection) {
      setText('#credits-title', site.creditsTitle || 'Credits');
      setText('#credits .head-note', site.creditsNote || '');
      var creditsList = creditsSection.querySelector('.credits-list');
      if (Array.isArray(site.credits) && site.credits.length && creditsList) {
        creditsSection.hidden = false;
        creditsList.innerHTML = '';
        site.credits.forEach(function (c) {
          var row = document.createElement('li');
          row.className = 'credit-row';
          var proj = document.createElement('span');
          proj.className = 'credit-project';
          proj.textContent = c.project || '';
          var art = document.createElement('span');
          art.className = 'credit-artist';
          art.textContent = c.artist || '';
          var role = document.createElement('span');
          role.className = 'credit-role';
          role.textContent = c.role || '';
          var yr = document.createElement('span');
          yr.className = 'credit-year';
          yr.textContent = c.year || '';
          row.appendChild(proj);
          row.appendChild(art);
          row.appendChild(role);
          row.appendChild(yr);
          if (c.notes) {
            var notes = document.createElement('p');
            notes.className = 'credit-notes';
            notes.textContent = c.notes;
            row.appendChild(notes);
          }
          creditsList.appendChild(row);
        });
      } else {
        creditsSection.hidden = true;
      }
    }

    // Merch
    setText('#merch-title', site.merchTitle);
    setText('#merch .merch-inner > div:first-child p', site.merchBody);
    setText('#merch .merch-note', site.merchNote);
    var merchBtn = document.querySelector('#merch .merch-side a.btn');
    if (merchBtn) {
      if (site.merchUrl) {
        merchBtn.href = site.merchUrl;
        merchBtn.target = '_blank';
        merchBtn.rel = 'noreferrer';
        merchBtn.textContent = 'Shop merch';
      } else {
        merchBtn.href = '#join';
        merchBtn.removeAttribute('target');
        merchBtn.removeAttribute('rel');
        merchBtn.textContent = 'Get early access';
      }
    }

    // Live shows
    setText('#live .head-note', site.liveNote);
    renderLiveShows(Array.isArray(site.shows) ? site.shows : [], site.liveEmpty);
    fetchBandsintownShows(Array.isArray(site.shows) ? site.shows : [], site.liveEmpty);

    // Studio, About, Contact
    setText('#studio .lede', site.studioLede);
    setText('#about .lede', site.aboutLede);
    var aboutPs = document.querySelectorAll('#about .about-text p');
    if (aboutPs[1] && site.aboutP1) aboutPs[1].textContent = site.aboutP1;
    if (aboutPs[2] && site.aboutP2) aboutPs[2].textContent = site.aboutP2;
    setText('#about .about-sign', site.aboutSign);

    setText('#contact-title', site.contactTitle);
    setText('#contact .lede', site.contactLede);

    // Social & email links
    var igUrl = site.instagramHandle ? 'https://www.instagram.com/' + site.instagramHandle + '/' : null;
    var studioIgUrl = site.studioInstagramHandle ? 'https://www.instagram.com/' + site.studioInstagramHandle + '/' : null;
    var ttUrl = site.tiktokHandle ? 'https://www.tiktok.com/@' + site.tiktokHandle : null;

    var navIg = document.querySelector('.nav-ig');
    if (navIg && igUrl) {
      navIg.href = igUrl;
      navIg.setAttribute('aria-label', 'Instagram, @' + site.instagramHandle);
    }

    var contactDirect = document.querySelectorAll('.contact-direct dd a');
    if (contactDirect[0] && site.bookingEmail) {
      contactDirect[0].href = 'mailto:' + site.bookingEmail;
      contactDirect[0].textContent = site.bookingEmail;
    }
    if (contactDirect[1] && igUrl) {
      contactDirect[1].href = igUrl;
      contactDirect[1].textContent = '@' + site.instagramHandle;
    }
    if (contactDirect[2] && ttUrl) {
      contactDirect[2].href = ttUrl;
      contactDirect[2].textContent = '@' + site.tiktokHandle;
    }

    var footerSocial = document.querySelectorAll('.footer-social a');
    if (footerSocial[0] && igUrl) footerSocial[0].href = igUrl;
    if (footerSocial[1] && ttUrl) footerSocial[1].href = ttUrl;
    if (footerSocial[2] && site.bookingEmail) footerSocial[2].href = 'mailto:' + site.bookingEmail;

    var joinSocial = document.querySelectorAll('.join-social a');
    if (joinSocial[0] && igUrl) joinSocial[0].href = igUrl;
    if (joinSocial[1] && ttUrl) joinSocial[1].href = ttUrl;
    if (joinSocial[2] && studioIgUrl) {
      joinSocial[2].href = studioIgUrl;
      joinSocial[2].textContent = '@' + site.studioInstagramHandle;
    }

    var studioIgBtn = document.querySelector('#studio .studio-actions .btn-line');
    if (studioIgBtn && studioIgUrl) {
      studioIgBtn.href = studioIgUrl;
      studioIgBtn.textContent = '@' + site.studioInstagramHandle;
    }
  }

  function renderLiveShows(shows, emptyMessage) {
    var liveBox = document.querySelector('#live .live');
    if (!liveBox) return;
    var existingList = liveBox.querySelector('.live-list');
    var emptyEl = liveBox.querySelector('.live-empty');
    if (Array.isArray(shows) && shows.length) {
      if (emptyEl) emptyEl.hidden = true;
      if (!existingList) {
        existingList = document.createElement('ul');
        existingList.className = 'live-list';
        liveBox.insertBefore(existingList, liveBox.firstChild);
      }
      existingList.innerHTML = '';
      shows.forEach(function (show) {
        var item = document.createElement('li');
        item.className = 'live-item';
        var d = document.createElement('span');
        d.className = 'live-date';
        d.textContent = show.date || '';
        var v = document.createElement('span');
        v.className = 'live-venue';
        v.textContent = show.venue || '';
        var c = document.createElement('span');
        c.className = 'live-city';
        c.textContent = show.city || '';
        item.appendChild(d);
        item.appendChild(v);
        item.appendChild(c);
        if (show.tickets) {
          var t = makeLink(show.tickets, 'Tickets');
          t.className = 'btn btn-line';
          item.appendChild(t);
        }
        existingList.appendChild(item);
      });
    } else {
      if (existingList) existingList.remove();
      if (emptyEl) {
        emptyEl.hidden = false;
        if (emptyMessage) emptyEl.textContent = emptyMessage;
      }
    }
  }

  function fetchBandsintownShows(manualShows, emptyMessage) {
    fetch('/api/bandsintown', { headers: { accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.events) && data.events.length) {
          renderLiveShows((manualShows || []).concat(data.events), emptyMessage);
        }
      })
      .catch(function () { /* ignore when static/offline */ });
  }

  fetch('/api/site', { headers: { accept: 'application/json' } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) { if (data && data.site) applySite(data.site); })
    .catch(function () { fetchBandsintownShows([], null); });

  /* ---------- close menu after tapping a link ---------- */
  var menu = document.querySelector('.nav-menu');
  if (menu) {
    menu.addEventListener('click', function (event) {
      if (event.target.tagName === 'A') menu.removeAttribute('open');
    });
  }
})();
