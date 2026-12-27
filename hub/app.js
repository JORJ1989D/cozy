/* The Cozy hub. Produced by Jack Orville Rose Jr */
'use strict';
(async () => {
  const $ = id => document.getElementById(id), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('cozy.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('cozy.' + k, JSON.stringify(v)); } catch { } } };
  const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k.filter(x => x != null && x !== false)); return e; };
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname), file = location.protocol === 'file:', note = t => { $('note').hidden = !t; $('note').textContent = t || ''; };
  if (file) { note('To play, close this page and open “Play Cozy on Windows.bat”, “Play Cozy on Mac.command” or “play-cozy-linux.sh” in this folder. Browsers block games that are opened straight from a file.'); return; }
  let G = []; try { G = await (await fetch('hub/games.json')).json(); } catch { note('The list of games did not load. Reload the page to try again.'); return; }
  const by = Object.fromEntries(G.map(g => [g.id, g])), MB = n => n > 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB', url = g => 'games/' + g.id + '/index.html';
  const CLOTH = ['#d9675b', '#4f9a86', '#d9a441', '#6f7fc0', '#b0679a', '#6da05a'], KINDS = [['', 'All'], ['farm', 'Farm and home'], ['jump', 'Platform'], ['story', 'Story and puzzles'], ['arcade', 'Arcade'], ['shoot', 'Shooting'], ['drive', 'Driving and flying'], ['fight', 'Fighting'], ['two', 'Two or more players']];
  $('sub').textContent = G.length + ' plush games that play with no internet';
  let kind = '', kept = store.get('kept', {}), C = null, job = null;
  const can = !local && 'serviceWorker' in navigator && 'caches' in window;
  if (can) { try { await navigator.serviceWorker.register('sw.js'); C = await caches.open('cozy-files'); } catch (e) { C = null; } }
  /* ---- games ---- */
  const cards = G.map((g, i) => { const b = el('button', { className: 'toy', onclick: () => open(g) }, el('span', { className: 'pic' }, el('img', { src: 'hub/covers/' + g.id + '.webp', alt: '', loading: i < 12 ? 'eager' : 'lazy', width: 400, height: 600 })), el('b', { textContent: g.title })); b.style.setProperty('--c', CLOTH[i % CLOTH.length]); b.g = g; return b; });
  $('grid').append(...cards);
  const isKept = g => local || kept[g.id] === g.v;
  const draw = () => { const q = $('q').value.trim().toLowerCase(); let n = 0; for (const c of cards) { const g = c.g, ok = (!kind || (kind === 'kept' ? isKept(g) : g.kinds.includes(kind))) && (!q || (g.title + ' ' + g.line).toLowerCase().includes(q)); c.hidden = !ok; n += ok; const k = !local && isKept(g); c.classList.toggle('kept', k); c.setAttribute('aria-label', g.title + (k ? ', saved for offline' : '')); } $('none').hidden = n > 0; };
  const kinds = KINDS.concat(C ? [['kept', 'Saved on this device']] : []);
  $('kinds').append(...kinds.map(([k, t]) => { const b = el('button', { textContent: t, onclick: () => { kind = k; for (const x of $('kinds').children) x.setAttribute('aria-pressed', x === b); draw(); } }); b.setAttribute('aria-pressed', !k); return b; }));
  $('q').oninput = draw; draw();
  /* ---- saving: every file a game needs goes into this browser, then sw.js serves it with no internet ---- */
  async function save(g, tell) {
    const m = await (await fetch('hub/files/' + g.id + '.json', { cache: 'no-cache' })).json(), old = kept[g.id] && kept[g.id] !== m.v; let done = 0, i = 0;
    const one = async () => { while (i < m.files.length) { if (job.stop) throw new DOMException('Stopped', 'AbortError'); const [p, s] = m.files[i++], u = new URL(p.split('/').map(encodeURIComponent).join('/'), location.href).href;
      const has = !old && await C.match(u); if (!has) { let ok = false; for (let t = 0; t < 4 && !ok; t++) { try { const r = await fetch(u, { cache: old ? 'no-cache' : 'default' }); if (!r.ok) throw Error(r.status); await C.put(u, r); ok = true; } catch (e) { if (e.name === 'QuotaExceededError') throw e; await new Promise(r => setTimeout(r, 700 * (t + 1))); } } if (!ok) throw Error('A file did not arrive: ' + p); }
      done += s; tell(done / m.size); } };
    await Promise.all(Array.from({ length: 6 }, one)); kept[g.id] = m.v; store.set('kept', kept);
  }
  const why = e => e.name === 'AbortError' ? 'Stopped. What has arrived so far is kept, so saving again carries on from here.' : e.name === 'QuotaExceededError' ? 'This device is out of room. Remove a saved game or free some space, then save again.' : 'Saving stopped because the connection dropped. Save again to carry on from here.';
  async function drop(g) { delete kept[g.id]; store.set('kept', kept); const need = new Set(); for (const id in kept) if (by[id]) for (const [p] of (await (await fetch('hub/files/' + id + '.json')).json()).files) need.add(p); for (const [p] of (await (await fetch('hub/files/' + g.id + '.json')).json()).files) if (!need.has(p)) await C.delete(new URL(p.split('/').map(encodeURIComponent).join('/'), location.href).href); }
  /* ---- one game ---- */
  const sheet = $('sheet'), body = $('body'), shut = () => sheet.close(); sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });
  const show = (...k) => { body.replaceChildren(...k.filter(Boolean)); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
  const closeB = () => el('button', { textContent: 'Close', onclick: shut });
  function open(g) {
    const bar = el('i'), wrap = el('div', { className: 'bar', hidden: true }, bar), say = el('p', { textContent: local ? '' : isKept(g) ? 'Saved on this device. It plays with no internet.' : MB(g.size) + ' to save. After that it plays with no internet.' });
    const go = el('a', { className: 'play', href: url(g), textContent: 'Play', onclick: () => store.set('last', g.id) });
    const sv = C && el('button', { textContent: isKept(g) ? 'Remove from this device' : kept[g.id] ? 'Save the new version' : 'Save for offline', onclick: async () => {
      if (job) { if (job.g === g) job.stop = true; else say.textContent = 'Another game is being saved. Wait for it to finish.'; return; }
      if (isKept(g)) { sv.disabled = true; await drop(g); draw(); open(g); return; }
      job = { g }; wrap.hidden = false; sv.textContent = 'Stop'; try { navigator.storage?.persist?.(); await save(g, f => { bar.style.width = f * 100 + '%'; say.textContent = 'Saving, ' + Math.floor(f * 100) + '%'; }); job = null; draw(); if (sheet.open && body.contains(sv)) open(g); } catch (e) { job = null; say.textContent = why(e); sv.textContent = 'Save for offline'; } } });
    show(g.shots.length ? el('div', { className: 'shots' }, ...g.shots.map(s => el('img', { src: s, alt: '', loading: 'lazy' }))) : null, el('h2', { textContent: g.title }), el('p', { textContent: g.line }),
      g.switch ? el('p', { textContent: 'The plush cast is a choice here: ' + (/beta/.test(g.id) ? 'press H in the game to swap everyone for their plush selves.' : 'pick “Plush animals” in the game’s settings.') }) : null, el('div', { className: 'go' }, go, sv, closeB()), wrap, say,
      g.controls.length ? el('table', {}, el('thead', {}, el('tr', {}, ...['Action', 'Controller', 'Keyboard'].map(t => el('th', { textContent: t })))), el('tbody', {}, ...g.controls.map(r => el('tr', {}, ...r.slice(0, 3).map(t => el('td', { textContent: t })))))) : null); go.focus();
  }
  /* ---- the menu ---- */
  const last = by[store.get('last')]; if (last) { $('last').hidden = false; $('last').textContent = 'Back to ' + last.title; $('last').onclick = () => { location.href = url(last); }; }
  $('any').onclick = () => { const L = cards.filter(c => !c.hidden); if (L.length) open(L[Math.random() * L.length | 0].g); };
  let look = true; try { look = localStorage.getItem('cozy.stitched') !== 'off'; } catch { }
  const lk = () => { $('look').textContent = 'Stitched look: ' + (look ? 'on' : 'off'); $('look').setAttribute('aria-pressed', look); }; lk(); $('look').onclick = () => { look = !look; try { localStorage.setItem('cozy.stitched', look ? 'on' : 'off'); } catch { } lk(); };
  if (!C) $('all').hidden = true;
  $('all').onclick = async () => {
    if (job) { job.stop = true; return; } const L = G.filter(g => !isKept(g)); if (!L.length) { note('Every game is saved on this device.'); return; }
    const need = L.reduce((a, g) => a + g.size, 0), room = await navigator.storage?.estimate?.().then(e => e.quota - e.usage).catch(() => 0) || 0;
    show(el('h2', { textContent: 'Save every game' }), el('p', { textContent: `${L.length} games, about ${MB(need)}.` + (room ? ` This browser has room for ${MB(room)}.` : '') + ' Keep this page open while they save. You can stop and carry on later.' }), el('div', { className: 'go' }, el('button', { textContent: 'Save every game', onclick: async () => {
      shut(); job = {}; $('all').textContent = 'Stop saving'; navigator.storage?.persist?.(); let n = 0; try { for (const g of L) { job.g = g; await save(g, f => note(`Saving ${g.title}, ${Math.floor(f * 100)}%. ${n} of ${L.length} games done.`)); n++; draw(); } note('Every game is saved on this device. They play with no internet.'); } catch (e) { note(why(e)); } job = null; $('all').textContent = 'Save every game'; } }), closeB()));
  };
  $('how').onclick = () => show(el('h2', { textContent: 'Playing offline' }), local ? el('p', { textContent: 'You are playing from this computer already. Nothing here uses the internet.' }) : el('p', { textContent: 'On this device: open a game and choose “Save for offline”. A green button is sewn onto each game you have saved. Open this same page with no internet to play them.' }),
    el('p', { textContent: 'On a computer, with every game at once:' }), el('ol', {}, el('li', { textContent: 'On the cozy page at github.com, choose Code, then Download ZIP, and unpack it.' }), el('li', { textContent: 'Open “Play Cozy on Windows.bat”, “Play Cozy on Mac.command” or “play-cozy-linux.sh”.' }), el('li', { textContent: 'Your browser opens Cozy from the folder. Close the small window to stop.' })),
    el('p', { textContent: 'In a game: Shift and Esc comes back here. Shift and F turns the stitched look on and off.' }), el('div', { className: 'go' }, closeB()));
  /* ---- arrows and controllers move between things on screen ---- */
  const spots = () => [...(sheet.open ? sheet : document).querySelectorAll('button,a[href],input')].filter(e => !e.disabled && e.offsetParent !== null);
  function move(dx, dy) { const a = document.activeElement, L = spots(); if (!L.includes(a)) { (sheet.open ? L[0] : $('any')).focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let best = null, bd = 1e9; for (const e of L) { if (e === a) continue; const s = e.getBoundingClientRect(), u = s.left + s.width / 2 - x, v = s.top + s.height / 2 - y, f = u * dx + v * dy, c = Math.abs(u * dy) + Math.abs(v * dx); if (f < 8) continue; const d = f + c * 2.2; if (d < bd) { bd = d; best = e; } } if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); } }
  addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || e.target.tagName === 'INPUT' && d[0]) return; e.preventDefault(); move(...d); });
  let held = {}, awake = false; const pad = () => { requestAnimationFrame(pad); const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p || document.hidden) return; const b = i => p.buttons[i]?.pressed, now = { l: b(14) || p.axes[0] < -.6, r: b(15) || p.axes[0] > .6, u: b(12) || p.axes[1] < -.6, d: b(13) || p.axes[1] > .6, a: b(0), b: b(1) }, t = performance.now(); if (!awake) { awake = !Object.values(now).some(Boolean); return; }
    for (const k in now) { if (!now[k]) { held[k] = 0; continue; } if (held[k] && t < held[k]) continue; const first = !held[k]; held[k] = t + (first ? 380 : 130); if (k === 'a') { if (first) document.activeElement?.click?.(); } else if (k === 'b') { if (first && sheet.open) shut(); } else move(k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); } }; pad();
})();
