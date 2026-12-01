(function () {
  'use strict';

  var authView = document.getElementById('auth-view');
  var editorView = document.getElementById('editor-view');
  var authTitle = document.getElementById('auth-title');
  var authSub = document.getElementById('auth-sub');
  var authForm = document.getElementById('auth-form');
  var authUser = document.getElementById('auth-user');
  var authPass = document.getElementById('auth-pass');
  var authConfirmWrap = document.getElementById('auth-confirm-wrap');
  var authConfirm = document.getElementById('auth-confirm');
  var authError = document.getElementById('auth-error');
  var authSubmit = document.getElementById('auth-submit');

  var siteForm = document.getElementById('site-form');
  var releasesEditor = document.getElementById('releases-editor');
  var creditsEditor = document.getElementById('credits-editor');
  var showsEditor = document.getElementById('shows-editor');
  var btnAddRelease = document.getElementById('btn-add-release');
  var btnAddCredit = document.getElementById('btn-add-credit');
  var creditsFileInput = document.getElementById('credits-file');
  var creditsUploadStatus = document.getElementById('credits-upload-status');
  var btnAddShow = document.getElementById('btn-add-show');
  var heroCoverFile = document.getElementById('hero-cover-file');
  var heroCoverClear = document.getElementById('hero-cover-clear');
  var heroCoverPreview = document.getElementById('hero-cover-preview');
  var heroCoverImg = document.getElementById('hero-cover-img');
  var heroCoverStatus = document.getElementById('hero-cover-status');
  var seasonThemesEnabled = document.getElementById('season-themes-enabled');
  var seasonThemesLabel = document.getElementById('season-themes-label');
  var seasonThemeSelect = document.getElementById('season-theme-select');
  var btnSaveTop = document.getElementById('btn-save-top');
  var btnSaveBottom = document.getElementById('btn-save-bottom');
  var btnLogout = document.getElementById('btn-logout');
  var saveStatus = document.getElementById('save-status');
  var saveStatusBottom = document.getElementById('save-status-bottom');
  var signedInUser = document.getElementById('signed-in-user');

  var pwForm = document.getElementById('pw-form');
  var pwStatus = document.getElementById('pw-status');

  var mode = 'login'; // 'setup' | 'login'
  var currentSite = null;

  var SIMPLE_FIELDS = [
    'announceText',
    'announceCta',
    'heroFlag',
    'heroTitleTop',
    'heroTitleBottom',
    'heroLede',
    'heroFine',
    'heroBased',
    'heroStudio',
    'heroLatest',
    'heroCoverUrl',
    'heroCaption',
    'spotifyUrl',
    'appleUrl',
    'amazonUrl',
    'instagramHandle',
    'studioInstagramHandle',
    'tiktokHandle',
    'bookingEmail',
    'musicNote',
    'merchTitle',
    'merchBody',
    'merchNote',
    'merchUrl',
    'liveNote',
    'liveEmpty',
    'studioLede',
    'aboutLede',
    'aboutP1',
    'aboutP2',
    'aboutSign',
    'contactTitle',
    'contactLede',
    'creditsTitle',
    'creditsNote',
    'seasonTheme',
    'bandsintownArtist',
  ];

  function api(path, options) {
    var opts = options || {};
    opts.headers = Object.assign({ 'content-type': 'application/json' }, opts.headers || {});
    opts.credentials = 'same-origin';
    return fetch(path, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error(data.error || ('Request failed (' + res.status + ')'));
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  function showAuth(isSetup) {
    mode = isSetup ? 'setup' : 'login';
    authView.hidden = false;
    editorView.hidden = true;
    authError.hidden = true;
    authPass.value = '';
    authConfirm.value = '';

    if (isSetup) {
      authTitle.textContent = 'Create owner login';
      authSub.textContent =
        'First time here? Pick a private username and password. Once created, only you can sign in to edit the site.';
      authConfirmWrap.hidden = false;
      authConfirm.required = true;
      authPass.autocomplete = 'new-password';
      authSubmit.textContent = 'Create login & enter';
    } else {
      authTitle.textContent = 'Owner login';
      authSub.textContent =
        'Sign in to edit headlines, releases, show dates and links on the live site.';
      authConfirmWrap.hidden = true;
      authConfirm.required = false;
      authPass.autocomplete = 'current-password';
      authSubmit.textContent = 'Sign in';
    }
  }

  function showEditor(username) {
    authView.hidden = true;
    editorView.hidden = false;
    signedInUser.textContent = username || 'owner';
    setStatus('', '');
    loadSite();
  }

  function setStatus(msg, kind) {
    [saveStatus, saveStatusBottom].forEach(function (el) {
      if (!el) return;
      el.textContent = msg;
      el.className = 'save-status' + (kind ? ' is-' + kind : '');
    });
  }

  function loadSite() {
    api('/api/site', { method: 'GET' })
      .then(function (res) {
        currentSite = res.site;
        populateForm(currentSite);
      })
      .catch(function (err) {
        setStatus(err.message, 'error');
      });
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read image file.')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Unsupported image format.')); };
        img.onload = function () {
          var maxDim = 1200;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          var outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          var dataUrl = canvas.toDataURL(outType, 0.86);
          if (dataUrl.length > 850000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function uploadCoverImage(file) {
    return compressImageFile(file).then(function (dataUrl) {
      return api('/api/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl: dataUrl }),
      });
    });
  }

  function syncHeroCoverPreview() {
    var val = siteForm.elements.heroCoverUrl ? siteForm.elements.heroCoverUrl.value.trim() : '';
    if (val) {
      heroCoverImg.src = val;
      heroCoverPreview.hidden = false;
      heroCoverClear.hidden = false;
    } else {
      heroCoverImg.removeAttribute('src');
      heroCoverPreview.hidden = true;
      heroCoverClear.hidden = true;
    }
  }

  function syncSeasonToggleUi() {
    if (!seasonThemesEnabled) return;
    var on = Boolean(seasonThemesEnabled.checked);
    if (seasonThemesLabel) {
      seasonThemesLabel.textContent = on
        ? 'On (visitors see the selected theme)'
        : 'Off (using default Mind Games look)';
    }
    if (seasonThemeSelect) {
      seasonThemeSelect.disabled = !on;
    }
  }

  function populateForm(site) {
    SIMPLE_FIELDS.forEach(function (key) {
      var input = siteForm.elements[key];
      if (input) input.value = site[key] || '';
    });
    if (seasonThemesEnabled) {
      seasonThemesEnabled.checked = Boolean(site.seasonThemesEnabled);
      syncSeasonToggleUi();
    }
    syncHeroCoverPreview();
    renderReleases(site.releases || []);
    renderCredits(site.credits || []);
    renderShows(site.shows || []);
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') {
          node.addEventListener(k.slice(2), attrs[k]);
        } else {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function fieldInput(labelText, name, value, opts) {
    var o = opts || {};
    var input;
    if (o.type === 'select') {
      input = el('select', { 'data-field': name });
      (o.options || []).forEach(function (opt) {
        var option = el('option', { value: opt.value, text: opt.label });
        if (opt.value === value) option.selected = true;
        input.appendChild(option);
      });
    } else if (o.type === 'textarea') {
      input = el('textarea', {
        rows: String(o.rows || 3),
        'data-field': name,
        placeholder: o.placeholder || '',
      });
      input.value = value || '';
    } else {
      input = el('input', {
        type: o.type || 'text',
        'data-field': name,
        placeholder: o.placeholder || '',
      });
      input.value = value || '';
    }
    var wrap = el('label', { class: 'field' + (o.span2 ? ' span-2' : '') }, [
      el('span', { text: labelText }),
      input,
    ]);
    return wrap;
  }

  function renderReleases(list) {
    releasesEditor.innerHTML = '';
    list.forEach(function (item, idx) {
      var card = el('div', { class: 'repeat-card', 'data-release-card': '1' });
      var head = el('div', { class: 'repeat-head' }, [
        el('span', { class: 'repeat-title', text: 'Release ' + (idx + 1) }),
        el('button', {
          type: 'button',
          class: 'btn btn-danger btn-sm',
          text: 'Remove',
          onclick: function () {
            card.remove();
          },
        }),
      ]);

      // Per-release album cover uploader
      var coverUrlInput = el('input', {
        type: 'text',
        'data-field': 'coverUrl',
        placeholder: 'Or paste cover URL (leave blank for built-in sleeve)',
      });
      coverUrlInput.value = item.coverUrl || '';

      var thumbImg = el('img', { alt: (item.title || 'Release') + ' cover' });
      var thumbWrap = el('div', { class: 'cover-thumb' }, [thumbImg]);
      var clearBtn = el('button', {
        type: 'button',
        class: 'btn btn-danger btn-sm',
        text: 'Remove cover',
      });
      var uploadNote = el('span', { class: 'upload-note' });

      function syncThumb() {
        var v = coverUrlInput.value.trim();
        if (v) {
          thumbImg.src = v;
          thumbWrap.hidden = false;
          clearBtn.hidden = false;
        } else {
          thumbImg.removeAttribute('src');
          thumbWrap.hidden = true;
          clearBtn.hidden = true;
        }
      }
      syncThumb();
      coverUrlInput.addEventListener('input', syncThumb);
      clearBtn.addEventListener('click', function () {
        coverUrlInput.value = '';
        uploadNote.textContent = '';
        syncThumb();
      });

      var fileInput = el('input', { type: 'file', accept: 'image/*' });
      fileInput.hidden = true;
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        uploadNote.textContent = 'Uploading...';
        uploadNote.className = 'upload-note';
        uploadCoverImage(file)
          .then(function (res) {
            coverUrlInput.value = res.url;
            syncThumb();
            uploadNote.textContent = 'Cover uploaded — click Save & publish.';
            uploadNote.className = 'upload-note is-ok';
          })
          .catch(function (err) {
            uploadNote.textContent = err.message;
            uploadNote.className = 'upload-note is-error';
          })
          .finally(function () {
            fileInput.value = '';
          });
      });

      var uploadLabel = el('label', { class: 'btn btn-line btn-sm file-btn' }, [
        'Upload album cover',
        fileInput,
      ]);

      var coverField = el('div', { class: 'field span-2' }, [
        el('span', { text: 'Album cover image' }),
        el('div', { class: 'upload-row' }, [
          thumbWrap,
          el('div', { class: 'upload-controls' }, [
            el('div', { class: 'upload-btns' }, [uploadLabel, clearBtn, uploadNote]),
            coverUrlInput,
          ]),
        ]),
      ]);

      // Full track credits textarea + .txt file loader
      var fullCreditsWrap = fieldInput(
        'Full track credits / liner notes (optional)',
        'fullCredits',
        item.fullCredits || '',
        {
          type: 'textarea',
          rows: 3,
          span2: true,
          placeholder: 'Produced by Moshe Rosenfeld\nWritten by Moshe Rosenfeld\nMixed & Mastered at Rosenfeld Productions',
        },
      );
      var trackCreditsFile = el('input', { type: 'file', accept: '.txt,.md,.csv,text/plain' });
      trackCreditsFile.hidden = true;
      trackCreditsFile.addEventListener('change', function () {
        var f = trackCreditsFile.files && trackCreditsFile.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var ta = fullCreditsWrap.querySelector('textarea');
          if (ta) ta.value = String(reader.result || '').trim();
        };
        reader.readAsText(f);
        trackCreditsFile.value = '';
      });
      var trackCreditsBtn = el('label', { class: 'btn btn-line btn-sm file-btn' }, [
        'Load credits from .txt file',
        trackCreditsFile,
      ]);
      fullCreditsWrap.appendChild(el('div', { class: 'upload-btns' }, [trackCreditsBtn]));

      var grid = el('div', { class: 'grid-2' }, [
        fieldInput('Title', 'title', item.title),
        fieldInput('Year', 'year', item.year, { placeholder: '2026' }),
        fieldInput('Short credit summary', 'credit', item.credit, { span2: true }),
        coverField,
        fullCreditsWrap,
        fieldInput('Fallback sleeve palette (if no cover uploaded)', 'style', item.style || 'mind', {
          type: 'select',
          options: [
            { value: 'mind', label: 'Sky & Crimson (Mind Games)' },
            { value: 'hope', label: 'Cobalt Sunburst (Hope in You)' },
            { value: 'fun', label: 'Warm Navy (Remember the Fun)' },
          ],
        }),
        fieldInput('Spotify link (optional — uses main link if blank)', 'spotify', item.spotify, {
          type: 'url',
          placeholder: 'https://open.spotify.com/...',
        }),
        fieldInput('Apple Music link (optional)', 'apple', item.apple, {
          type: 'url',
          placeholder: 'https://music.apple.com/...',
        }),
        fieldInput('Amazon link (optional)', 'amazon', item.amazon, {
          type: 'url',
          placeholder: 'https://music.amazon.com/...',
        }),
      ]);
      card.appendChild(head);
      card.appendChild(grid);
      releasesEditor.appendChild(card);
    });
  }

  function renderCredits(list) {
    creditsEditor.innerHTML = '';
    list.forEach(function (item, idx) {
      var card = el('div', { class: 'repeat-card', 'data-credit-card': '1' });
      var head = el('div', { class: 'repeat-head' }, [
        el('span', { class: 'repeat-title', text: 'Credit ' + (idx + 1) }),
        el('button', {
          type: 'button',
          class: 'btn btn-danger btn-sm',
          text: 'Remove',
          onclick: function () {
            card.remove();
          },
        }),
      ]);
      var grid = el('div', { class: 'grid-2' }, [
        fieldInput('Song / Project', 'project', item.project, { placeholder: 'Mind Games' }),
        fieldInput('Artist', 'artist', item.artist, { placeholder: 'Moshe Rosenfeld' }),
        fieldInput('Role', 'role', item.role, { placeholder: 'Producer, Vocals, Mixing' }),
        fieldInput('Year', 'year', item.year, { placeholder: '2026' }),
        fieldInput('Notes (optional)', 'notes', item.notes, {
          span2: true,
          placeholder: 'Recorded at Rosenfeld Productions',
        }),
      ]);
      card.appendChild(head);
      card.appendChild(grid);
      creditsEditor.appendChild(card);
    });
  }

  function parseCreditsText(text) {
    var lines = String(text || '')
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
    var parsed = [];
    lines.forEach(function (line, i) {
      // Skip CSV header row if present
      if (i === 0 && /^(project|song|title)\s*[,|\t]/i.test(line)) return;
      var parts;
      if (line.indexOf('|') !== -1) parts = line.split('|');
      else if (line.indexOf('\t') !== -1) parts = line.split('\t');
      else if (line.indexOf(',') !== -1) parts = line.split(',');
      else if (line.indexOf(' - ') !== -1) parts = line.split(' - ');
      else parts = [line];

      parts = parts.map(function (p) { return p.trim().replace(/^["']|["']$/g, ''); });
      parsed.push({
        project: parts[0] || '',
        artist: parts[1] || '',
        role: parts[2] || '',
        year: parts[3] || '',
        notes: parts[4] || '',
      });
    });
    return parsed;
  }

  function renderShows(list) {
    showsEditor.innerHTML = '';
    list.forEach(function (item, idx) {
      var card = el('div', { class: 'repeat-card', 'data-show-card': '1' });
      var head = el('div', { class: 'repeat-head' }, [
        el('span', { class: 'repeat-title', text: 'Show ' + (idx + 1) }),
        el('button', {
          type: 'button',
          class: 'btn btn-danger btn-sm',
          text: 'Remove',
          onclick: function () {
            card.remove();
          },
        }),
      ]);
      var grid = el('div', { class: 'grid-2' }, [
        fieldInput('Date', 'date', item.date, { placeholder: 'May 14, 2026' }),
        fieldInput('Venue / Event', 'venue', item.venue, { placeholder: 'Teaneck Armory' }),
        fieldInput('City', 'city', item.city, { placeholder: 'Teaneck, NJ' }),
        fieldInput('Tickets / Info URL (optional)', 'tickets', item.tickets, {
          type: 'url',
          placeholder: 'https://...',
        }),
      ]);
      card.appendChild(head);
      card.appendChild(grid);
      showsEditor.appendChild(card);
    });
  }

  function collectPayload() {
    var payload = {};
    SIMPLE_FIELDS.forEach(function (key) {
      var input = siteForm.elements[key];
      if (input) payload[key] = input.value.trim();
    });
    if (seasonThemesEnabled) {
      payload.seasonThemesEnabled = Boolean(seasonThemesEnabled.checked);
    }

    payload.releases = Array.prototype.map
      .call(releasesEditor.querySelectorAll('[data-release-card]'), function (card, idx) {
        function val(field) {
          var f = card.querySelector('[data-field="' + field + '"]');
          return f ? f.value.trim() : '';
        }
        var title = val('title');
        return {
          id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'release-' + (idx + 1),
          title: title || 'Untitled',
          year: val('year') || '2026',
          credit: val('credit'),
          fullCredits: val('fullCredits'),
          coverUrl: val('coverUrl'),
          style: val('style') || 'mind',
          spotify: val('spotify'),
          apple: val('apple'),
          amazon: val('amazon'),
        };
      });

    payload.credits = Array.prototype.map
      .call(creditsEditor.querySelectorAll('[data-credit-card]'), function (card) {
        function val(field) {
          var f = card.querySelector('[data-field="' + field + '"]');
          return f ? f.value.trim() : '';
        }
        return {
          project: val('project'),
          artist: val('artist'),
          role: val('role'),
          year: val('year'),
          notes: val('notes'),
        };
      })
      .filter(function (c) {
        return c.project || c.role || c.artist;
      });

    payload.shows = Array.prototype.map
      .call(showsEditor.querySelectorAll('[data-show-card]'), function (card) {
        function val(field) {
          var f = card.querySelector('[data-field="' + field + '"]');
          return f ? f.value.trim() : '';
        }
        return {
          date: val('date'),
          venue: val('venue'),
          city: val('city'),
          tickets: val('tickets'),
        };
      })
      .filter(function (s) {
        return s.date || s.venue;
      });

    return payload;
  }

  function saveSite() {
    btnSaveTop.disabled = true;
    btnSaveBottom.disabled = true;
    setStatus('Saving...', '');

    api('/api/site', {
      method: 'PUT',
      body: JSON.stringify(collectPayload()),
    })
      .then(function (res) {
        currentSite = res.site;
        populateForm(currentSite);
        setStatus('Saved & live on the website.', 'ok');
      })
      .catch(function (err) {
        if (err.status === 401) {
          showAuth(false);
          return;
        }
        setStatus(err.message, 'error');
      })
      .finally(function () {
        btnSaveTop.disabled = false;
        btnSaveBottom.disabled = false;
      });
  }

  authForm.addEventListener('submit', function (e) {
    e.preventDefault();
    authError.hidden = true;
    var username = authUser.value.trim();
    var password = authPass.value;

    if (username.length < 2) {
      authError.textContent = 'Enter a username (at least 2 characters).';
      authError.hidden = false;
      return;
    }
    if (password.length < 6) {
      authError.textContent = 'Password must be at least 6 characters.';
      authError.hidden = false;
      return;
    }
    if (mode === 'setup' && password !== authConfirm.value) {
      authError.textContent = 'Passwords do not match.';
      authError.hidden = false;
      return;
    }

    authSubmit.disabled = true;
    var endpoint = mode === 'setup' ? '/api/auth/setup' : '/api/auth/login';
    api(endpoint, {
      method: 'POST',
      body: JSON.stringify({ username: username, password: password }),
    })
      .then(function (res) {
        showEditor(res.username);
      })
      .catch(function (err) {
        authError.textContent = err.message;
        authError.hidden = false;
      })
      .finally(function () {
        authSubmit.disabled = false;
      });
  });

  siteForm.addEventListener('submit', function (e) {
    e.preventDefault();
    saveSite();
  });

  btnSaveTop.addEventListener('click', saveSite);

  btnAddRelease.addEventListener('click', function () {
    var existing = collectPayload().releases;
    existing.push({
      id: 'new-release',
      title: 'New Single',
      year: String(new Date().getFullYear()),
      credit: 'Production, songwriting, vocals.',
      fullCredits: '',
      coverUrl: '',
      style: 'mind',
      spotify: '',
      apple: '',
      amazon: '',
    });
    renderReleases(existing);
  });

  if (btnAddCredit) {
    btnAddCredit.addEventListener('click', function () {
      var existing = collectPayload().credits;
      existing.push({
        project: '',
        artist: 'Moshe Rosenfeld',
        role: '',
        year: String(new Date().getFullYear()),
        notes: '',
      });
      renderCredits(existing);
    });
  }

  if (creditsFileInput) {
    creditsFileInput.addEventListener('change', function () {
      var file = creditsFileInput.files && creditsFileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var added = parseCreditsText(reader.result);
        if (!added.length) {
          creditsUploadStatus.textContent = 'No credit lines found in that file.';
          creditsUploadStatus.className = 'upload-note is-error';
          return;
        }
        var existing = collectPayload().credits.concat(added);
        renderCredits(existing);
        creditsUploadStatus.textContent =
          'Imported ' + added.length + ' credit' + (added.length === 1 ? '' : 's') + ' — click Save & publish.';
        creditsUploadStatus.className = 'upload-note is-ok';
      };
      reader.readAsText(file);
      creditsFileInput.value = '';
    });
  }

  if (heroCoverFile) {
    heroCoverFile.addEventListener('change', function () {
      var file = heroCoverFile.files && heroCoverFile.files[0];
      if (!file) return;
      heroCoverStatus.textContent = 'Uploading...';
      heroCoverStatus.className = 'upload-note';
      uploadCoverImage(file)
        .then(function (res) {
          siteForm.elements.heroCoverUrl.value = res.url;
          syncHeroCoverPreview();
          heroCoverStatus.textContent = 'Hero cover uploaded — click Save & publish.';
          heroCoverStatus.className = 'upload-note is-ok';
        })
        .catch(function (err) {
          heroCoverStatus.textContent = err.message;
          heroCoverStatus.className = 'upload-note is-error';
        })
        .finally(function () {
          heroCoverFile.value = '';
        });
    });
  }

  if (heroCoverClear) {
    heroCoverClear.addEventListener('click', function () {
      siteForm.elements.heroCoverUrl.value = '';
      heroCoverStatus.textContent = '';
      syncHeroCoverPreview();
    });
  }

  if (siteForm.elements.heroCoverUrl) {
    siteForm.elements.heroCoverUrl.addEventListener('input', syncHeroCoverPreview);
  }
  if (seasonThemesEnabled) {
    seasonThemesEnabled.addEventListener('change', syncSeasonToggleUi);
  }

  btnAddShow.addEventListener('click', function () {
    var existing = collectPayload().shows;
    existing.push({ date: '', venue: '', city: '', tickets: '' });
    renderShows(existing);
  });

  btnLogout.addEventListener('click', function () {
    api('/api/auth/logout', { method: 'POST' }).finally(function () {
      showAuth(false);
    });
  });

  pwForm.addEventListener('submit', function (e) {
    e.preventDefault();
    pwStatus.textContent = '';
    pwStatus.className = 'save-status';
    var currentPassword = pwForm.elements.currentPassword.value;
    var newPassword = pwForm.elements.newPassword.value;
    if (newPassword.length < 6) {
      pwStatus.textContent = 'New password must be at least 6 characters.';
      pwStatus.className = 'save-status is-error';
      return;
    }
    api('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: currentPassword, newPassword: newPassword }),
    })
      .then(function () {
        pwForm.reset();
        pwStatus.textContent = 'Password updated.';
        pwStatus.className = 'save-status is-ok';
      })
      .catch(function (err) {
        pwStatus.textContent = err.message;
        pwStatus.className = 'save-status is-error';
      });
  });

  // Boot: check auth status
  api('/api/auth/status', { method: 'GET' })
    .then(function (status) {
      if (!status.hasOwner) {
        showAuth(true);
      } else if (status.authenticated) {
        showEditor(status.username);
      } else {
        showAuth(false);
      }
    })
    .catch(function () {
      showAuth(false);
    });
})();
