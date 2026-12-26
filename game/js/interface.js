'use strict';
/* Interface : pas de barre de verbes. Le curseur affiche la pensée du héros, une par bouton de souris.
   Le sac s'ouvre par-dessus la scène, et ses objets se font glisser. Clavier et manette pilotent la même chose. */
if (!HEADLESS) UI = (() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  let stage, scale = 1, mx = 960, my = 500, sacOn = false, press = null, sol = false, solT = 0, lastClick = 0, focusT = null, onClose = null, passe = 0;
  function fit() { const w = innerWidth, h = innerHeight; scale = Math.min(w / W, h / H); stage.style.transform = `translate(${(w - W * scale) / 2}px,${(h - H * scale) / 2}px) scale(${scale})`; }
  const pos = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
  const libre = () => !G.busy && G.started && G.room && !panneau(), panneau = () => $('#menu').style.display === 'flex';

  /* ---------- la pensée au bout du curseur ---------- */
  const SOURIS = d => `<svg viewBox="0 0 26 36"><rect x="2" y="2" width="22" height="32" rx="11" fill="#1a1036" stroke="#fff3d6" stroke-width="2.6"/><path d="${d ? 'M13 3.2 A9.8 9.8 0 0 1 22.8 13 V15 H13Z' : 'M13 3.2 A9.8 9.8 0 0 0 3.2 13 V15 H13Z'}" fill="${d ? '#8de0d2' : '#ffb347'}"/><path d="M13 3V15M3 15H23" stroke="#fff3d6" stroke-width="2"/></svg>`;
  const BTN = d => G.pad ? `<b class="pad ${d ? 'x' : 'a'}">${d ? 'X' : 'A'}</b>` : SOURIS(d);
  let lastHtml = '';
  function sentence() {
    const b = $('#pensee'); if (!b) return; const t = G.hoverItem ? ITEMS[G.hoverItem] : G.hover; let h = '';
    if (!G.busy && !panneau() && (t || G.held)) {
      if (G.held) { const ok = t && EASY() && compatible(G.held, t); $('#held').classList.toggle('ok', !!ok); h = t && t.exit && !t.on ? '' : `<div class="g"><span>${penseeObjet(G.held, t)}</span></div>`; }
      else actes(t).forEach((v, i) => { const p = pensee(t, v) || nameOf(t); h += `<div class="${i ? 'd' : 'g'}${epuise(t, v) ? ' vu' : ''}">${actes(t).length > 1 || G.pad ? BTN(i) : ''}<span>${p}</span></div>`; });
    }
    if (h !== lastHtml) { b.innerHTML = lastHtml = h; b.classList.toggle('on', !!h); } place();
  }
  function place() {
    const b = $('#pensee'); if (!lastHtml) return; const w = b.offsetWidth, h = b.offsetHeight; let x = mx + 34, y = my + 22; if (G.held) { x += 60; y += 30; }
    if (G.pad && focusT && !G.held && !sacOn) { const r = rectOf(focusT); if (r) { x = r[0] + r[2] / 2 - G.cam - w / 2; y = r[1] - h - 14; if (y < 14) y = Math.min(H - h - 20, r[1] + r[3] + 14); } } else { if (x + w > W - 14) x = mx - w - 24; if (y + h > H - 14) y = my - h - 18; }
    b.style.transform = `translate(${Math.max(14, Math.min(W - w - 14, x))}px,${Math.max(14, y)}px)`;
  }
  const compatible = (id, t) => isItem(t) ? !!COMBOS[id + '+' + t.id] : !!(t.on && t.on[id]);

  /* ---------- objet en main ---------- */
  function prendre(id) { G.held = id; sfx('click'); hold(); sentence(); }
  function poser() { G.held = null; press = null; hold(); $$('.slot').forEach(s => s.classList.remove('on')); sentence(); }
  function hold() { const c = $('#held'); if (G.held) { c.style.display = 'block'; if (c.dataset.i !== G.held) { c.style.backgroundImage = `url(assets/it_${G.held}.webp)`; c.dataset.i = G.held; } c.style.transform = `translate(${mx - 50}px,${my - 50}px)`; } else { c.style.display = 'none'; c.classList.remove('ok'); } }

  /* ---------- scène ---------- */
  const passer = () => { passe = performance.now(); skipLine(); }; // un clic de trop à la fin d'un dialogue ne doit pas en relancer un
  async function clicScene(dbl, droite) {
    if (performance.now() - passe < 260) return;
    const t = G.pad && focusT ? focusT : hit(mx, my), h = G.hero; sol = false; if (sacOn) { sac(false); if (!t && !G.held) return; }
    if (G.approach) { const c = G.cur; stopWalk(); await c; if (G.pad && t) focusT = t; } if (G.busy) return; // à la manette, insister pendant la marche garde la même cible
    if (G.held) { const it = G.held; poser(); if (t && !(t.exit && !t.on)) return perform('use', t, it); return; }
    if (!t) { if (droite) return; sol = true; solT = 0; walkTo(mx + G.cam, my); if (dbl) h.run = true; return; }
    const A = actes(t), v = droite && A[1] || A[0]; if (!v) return; stopWalk(); G.hover = null; const p = perform(v, t, null, { vite: dbl && v === 'go' }); if (dbl) h.run = true; await p; survol();
  }
  function survol() { if (G.busy || panneau()) { G.hover = null; sentence(); return; } const sous = sacOn && dansSac(mx, my); const t = sous ? null : G.pad ? focusT && targets().includes(focusT) ? focusT : null : hit(mx, my); if (t !== G.hover) G.hover = t; cv.style.cursor = G.held ? 'none' : t ? 'pointer' : 'default'; sentence(); }

  /* ---------- le sac ---------- */
  const dansSac = (x, y) => { const r = $('#sac').getBoundingClientRect(), s = stage.getBoundingClientRect(); const a = (r.left - s.left) / scale, b = (r.top - s.top) / scale; return x >= a && x <= a + r.width / scale && y >= b && y <= b + r.height / scale; };
  function sac(on) { if (on && (G.busy || !G.started || panneau() || $('#ui').style.display === 'none')) return; if (on === sacOn) return; sacOn = on; $('#sac').classList.toggle('on', on); $('#sacb').classList.toggle('on', on); if (on) { sfx('zip'); inv(); if (G.pad) focusSlot($$('.slot[data-i]')[0]); } else { if (G.s && !G.held) G.s.nv = []; G.hoverItem = null; $('#sacb i').style.display = 'none'; } sentence(); }
  function inv() {
    const b = $('#cases'); if (!b || !G.s) return; b.innerHTML = ''; const L = [...permanents(), ...G.s.inv], n = Math.max(16, Math.ceil(L.length / 8) * 8), nv = G.s.nv || []; $('#sacb i').style.display = nv.length && !sacOn ? 'block' : 'none';
    for (let i = 0; i < n; i++) { const id = L[i], s = el('div', 'slot' + (id ? '' : ' vide') + (id && nv.includes(id) ? ' nv' : '')); if (id) { s.dataset.i = id; s.innerHTML = `<div style="background-image:url(assets/it_${id}.webp)"></div>`; s.onpointerdown = e => { e.preventDefault(); audioStart(); [mx, my] = pos(e); if (G.busy || G.held) return; press = { id, x: mx, y: my, b: e.button }; if (s.releasePointerCapture) try { s.releasePointerCapture(e.pointerId); } catch (_) { } }; s.oncontextmenu = e => e.preventDefault(); s.onpointerenter = () => { if (!G.pad) { G.hoverItem = id; sentence(); } }; s.onpointerleave = () => { if (G.hoverItem === id) { G.hoverItem = null; sentence(); } }; } b.append(s); }
  }
  async function objet(id, i) { const it = ITEMS[id], A = actes(it), v = A[i] || A[0]; if (!v || G.busy) return; const r = G.s.room; sac(false); await perform(v, it); if (G.s && G.s.room === r && !G.busy && !panneau() && v === 'look') sac(true); }
  async function marier(a, b) { poser(); if (a === b) return; const r = G.s.room; sac(false); await perform('use', ITEMS[b], a); if (G.s && G.s.room === r && !G.busy && !panneau()) sac(true); }
  function relache(e) {
    [mx, my] = pos(e); sol = false; const p = press; press = null; const c = document.elementFromPoint(e.clientX, e.clientY), s = c && c.closest && c.closest('.slot[data-i]');
    if (G.held && c && c.closest && c.closest('#sacb')) return poser(); if (G.held && p && p.tire) { if (sacOn && s) return marier(G.held, s.dataset.i); if (sacOn && dansSac(mx, my)) return poser(); return clicScene(false); }
    if (G.held && !p) { if (sacOn && s) return marier(G.held, s.dataset.i); return; }
    if (p && s && s.dataset.i === p.id) { if (p.b === 2) return objet(p.id, 1); if (G.opts.clicPrise) { prendre(p.id); s.classList.add('on'); return; } return objet(p.id, 0); }
  }
  function bouge(e) {
    [mx, my] = pos(e); if (G.pad) { G.pad = false; document.body.classList.remove('manette'); focusT = null; }
    if (press && !press.tire && !G.held && press.b === 0 && Math.hypot(mx - press.x, my - press.y) > 12) { press.tire = true; prendre(press.id); }
    if (G.held && sacOn && !dansSac(mx, my)) sac(false); if (G.held) hold(); survol();
  }
  function fly(id) { const f = el('div', 'vol'); f.style.backgroundImage = `url(assets/it_${id}.webp)`; $('#stage').append(f); const x = Math.max(60, Math.min(W - 220, G.hero.x - G.cam - 80)), y = Math.max(80, G.hero.y - depthH(G.hero.y) * .75); f.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px,${y - 90}px) scale(1.5)`, opacity: 1, offset: .3 }, { transform: `translate(${x}px,${y - 90}px) scale(1.4)`, opacity: 1, offset: .6 }, { transform: 'translate(1738px,890px) scale(.35)', opacity: .9 }], { duration: 1150, easing: 'ease-in-out' }).onfinish = () => { f.remove(); $('#sacb').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22) rotate(-6deg)' }, { transform: 'scale(1)' }], 260); }; }

  /* ---------- branchements ---------- */
  function init() {
    stage = $('#stage'); cv = $('#cv'); cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; fit(); addEventListener('resize', fit); requestAnimationFrame(frame);
    addEventListener('pointermove', bouge); addEventListener('pointerup', relache); addEventListener('pointercancel', () => { sol = false; poser(); });
    cv.addEventListener('contextmenu', e => { e.preventDefault(); [mx, my] = pos(e); if (G.held) return poser(); if (G.busy && !G.approach) { passer(); return; } if (G.room && G.started) clicScene(false, true); });
    cv.addEventListener('pointerdown', e => { if (e.button) return; audioStart(); [mx, my] = pos(e); if (G.busy && !G.approach) { if (G.plan && G.passY && mx > W - 360 && Math.abs(my - G.passY) < 60) skipScene(); else passer(); return; } if (!G.room || !G.started) return; const d = performance.now() - lastClick < 350; lastClick = performance.now(); clicScene(d); });
    addEventListener('wheel', e => { if (!libre()) return; if (e.deltaY < 0 && !sacOn) sac(true); else if (e.deltaY > 0 && sacOn) sac(false); }, { passive: true });
    addEventListener('keydown', key); addEventListener('keyup', e => { if (e.key === 'Tab') G.showHS = false; delete touches[e.key]; }); addEventListener('blur', () => { touches = {}; sol = false; G.showHS = false; });
    $('#sacb').onclick = () => { audioStart(); if (G.held) return poser(); sac(!sacOn); }; $('#gear').onclick = () => { if (G.busy && !G.approach) return; menu(true); }; $('#sacx').onclick = () => sac(false); addEventListener('beforeunload', autosave);
  }
  let touches = {};
  function key(e) {
    if (panneau()) { if (e.key === 'Escape') menu(false); else if (G.question && '1234'.includes(e.key)) { const b = $$('.rep')[+e.key - 1]; b && b.click(); } return; }
    if (G.choosing) { const n = +e.key; if (n && n <= G.choosing.opts.length) $$('.choice')[n - 1].click(); return; } const k = e.key.toLowerCase();
    if (e.key === 'Escape') { if (G.held) poser(); else if (sacOn) sac(false); else if (G.busy) skipScene(); else if (G.started) menu(true); return; } if (e.key === ' ' || e.key === '.' || e.key === 'Enter') { if (G.busy) skipLine(); e.preventDefault(); return; }
    if (e.key === 'Tab') { e.preventDefault(); G.showHS = true; return; } if (e.key === 'F5' && !e.ctrlKey && G.started) { e.preventDefault(); menu(true); return; } if (k === 'f') return fs(); if (e.key.startsWith('Arrow')) { touches[e.key] = 1; e.preventDefault(); return; }
    if (!libre()) return; if (k === 'i' || k === 'e') sac(!sacOn); else if (k === 'l') { sac(false); liste(); } else if (k === 'h') { sac(false); hintMenu(); } else if (k === 'c' && F.quiz1) { sac(false); cartes(); }
  }
  const fs = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); };

  /* ---------- manette ---------- */
  let pb = [], rep = 0, axN = 0;
  const visibles = () => { const r = panneau() ? '#panel' : G.choosing ? '#choices' : $('#title').style.display === 'block' ? '#tmenu' : null; return r ? $$(r + ' button,' + r + ' input').filter(q => q.offsetParent) : []; };
  function focusSlot(s) { $$('.slot').forEach(q => q.classList.remove('foc')); if (!s) { G.hoverItem = null; return; } s.classList.add('foc'); G.hoverItem = s.dataset.i || null; const r = s.getBoundingClientRect(), t = stage.getBoundingClientRect(); mx = (r.left - t.left) / scale + 70; my = (r.top - t.top) / scale + 60; if (G.held) hold(); sentence(); }
  function cycle(d) { const L = targets().map(t => [t, rectOf(t)]).filter(q => q[1]).sort((a, b) => a[1][0] + a[1][2] / 2 - b[1][0] - b[1][2] / 2); if (!L.length) return; let i = L.findIndex(q => q[0] === focusT); i = i < 0 ? 0 : (i + d + L.length) % L.length; vise(L[i][0]); }
  function vise(t) { focusT = t; G.hover = t; const r = t && rectOf(t); if (r) { mx = r[0] + r[2] / 2 - G.cam; my = r[1] + r[3] / 2; if (G.held) hold(); } sentence(); }
  function proche() { const h = G.hero, d = h.dir === 'r' ? 1 : h.dir === 'l' ? -1 : 0; let b = null, bd = 420; for (const t of targets()) { const r = rectOf(t); if (!r) continue; const x = Math.max(r[0], Math.min(r[0] + r[2], h.x + d * 90)), y = Math.max(r[1], Math.min(r[1] + r[3], h.y - 120)), q = Math.hypot(x - h.x - d * 90, (y - h.y + 120) * .8) + Math.sqrt(r[2] * r[3]) * .12; if (q < bd) { bd = q; b = t; } } if (b !== focusT) vise(b); }
  function dir(dx, dy) { // croix directionnelle : menus, sac, puis zones de la scène
    const V = visibles(); if (V.length) { let i = V.indexOf(document.activeElement); const a = V[i]; if (a && a.type === 'range' && dx) { a.value = +a.value + dx * +a.step; a.oninput(); return; } i = i < 0 ? 0 : (i + (dy || dx) + V.length) % V.length; V[i].focus(); V[i].scrollIntoView({ block: 'nearest' }); return; }
    if (sacOn) { const S = $$('.slot'); let i = S.findIndex(s => s.classList.contains('foc')); i = Math.max(0, Math.min(S.length - 1, i + dx + dy * 8)); if (S[i].dataset.i) focusSlot(S[i]); else if (dx > 0 || dy > 0) { const L = S.filter(s => s.dataset.i); focusSlot(L[L.length - 1]); } return; } if (!G.busy) cycle(dx || dy);
  }
  function bouton(i) {
    if (i === 9) { if (panneau()) menu(false); else if (G.busy) skipScene(); else if (G.started) menu(true); return; } const V = visibles();
    if (V.length) { if (i === 0) { const a = document.activeElement; if (V.includes(a) && a.click) a.click(); else V[0].focus(); } else if (i === 1 && panneau()) menu(false); return; }
    if (sacOn) { const s = $('.slot.foc'), id = s && s.dataset.i; if (i === 1 || i === 3) { if (G.held) poser(); sac(false); } else if (id && G.held) { if (i === 0) marier(G.held, id); } else if (id && i === 0) { prendre(id); sac(false); proche(); } else if (id && i === 2) objet(id, 0); else if (id && i === 5) objet(id, 1); return; }
    if (G.busy && !G.approach) { if (i === 0 || i === 1) passer(); return; } if (i === 0) { if (focusT) clicScene(false); } else if (i === 2) { if (focusT && !G.held) clicScene(false, true); } else if (i === 1) { if (G.held) poser(); } else if (i === 3) sac(true); else if (i === 4) cycle(-1); else if (i === 5) cycle(1); else if (i === 8) liste();
  }
  function tick(dt) {
    if (sol && !G.busy && (solT += dt) > .28) { solT = .16; const r = G.hero.run; if (!hit(mx, my)) { walkTo(mx + G.cam, my); G.hero.run = r; } }
    let vx = (touches.ArrowRight || 0) - (touches.ArrowLeft || 0), vy = (touches.ArrowDown || 0) - (touches.ArrowUp || 0), court = false; const g = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(q => q && q.connected);
    if (g) {
      const p = g.buttons.map(b => b.pressed), ax = g.axes[0] || 0, ay = g.axes[1] || 0; if ((p.some(Boolean) || Math.hypot(ax, ay) > .4) && !G.pad) { G.pad = true; document.body.classList.add('manette'); lastHtml = ''; if (!focusT && G.room && G.started && !G.busy) proche(); audioStart(); }
      if (G.pad) { p.forEach((v, i) => { if (v && !pb[i] && i < 12 && i !== 6 && i !== 7) bouton(i); }); G.showHS = !!(p[6] || p[7]); const menuOuvert = visibles().length || sacOn; let dx = (p[15] ? 1 : 0) - (p[14] ? 1 : 0), dy = (p[13] ? 1 : 0) - (p[12] ? 1 : 0); const rx = g.axes[2] || 0; if (menuOuvert) { if (!dx && Math.abs(ax) > .6) dx = Math.sign(ax); if (!dy && Math.abs(ay) > .6) dy = Math.sign(ay); } else if (!dx && Math.abs(rx) > .6) dx = Math.sign(rx); if (dx || dy) { if ((rep -= dt) <= 0) { dir(dx, dy); rep = axN++ ? .14 : .38; } } else { rep = 0; axN = 0; } if (!menuOuvert && Math.hypot(ax, ay) > .25) { vx = ax; vy = ay; court = Math.hypot(ax, ay) > .93 && !!p[1]; } }
      pb = p;
    }
    if ((vx || vy) && libre() && !sacOn && !(G.room && G.room.noHero)) { drive(vx, vy, dt, court); proche(); if (!G.pad) sentence(); }
  }

  /* ---------- panneaux ---------- */
  function panel(titre, build, cls, fin) { sac(false); if (onClose) { const f = onClose; onClose = null; f(); } onClose = fin || null; $('#menu').style.display = 'flex'; const p = $('#panel'); p.className = cls || ''; p.innerHTML = ''; if (titre) p.append(el('h2', '', titre)); build(p); p.scrollTop = 0; G.hover = null; sentence(); if (G.pad) { const V = visibles(); V[0] && V[0].focus(); } }
  const btn = (t, f, c) => { const b = el('button', 'mbtn ' + (c || ''), t); b.onclick = () => { audioStart(); sfx('click'); f(); }; return b; };
  function menu(on) {
    if (!on) { $('#menu').style.display = 'none'; const f = onClose; onClose = null; if (f) f(); survol(); return; }
    panel('Pause syndicale', p => { p.append(btn('Reprendre', () => menu(false)), btn('Sauvegarder', () => slots(true)), btn('Charger', () => slots(false)), btn('Ma liste de choses à faire', liste), btn('Album : l\'histoire jusqu\'ici', () => album(0, () => menu(true))), btn('Indices (Tonton Gérard)', () => { menu(false); if (!G.busy) hintMenu(); }), btn('Relire les dialogues', logv), btn('Options', options), btn("Retour à l'écran titre", () => { autosave(); location.reload(); })); });
  }
  function slots(sv) { panel(sv ? 'Sauvegarder' : 'Charger', p => { for (const k of ['auto', '1', '2', '3', '4', '5']) { if (sv && k === 'auto') continue; const s = LS.get(k); const d = s ? `${s.label} · ${Math.floor(s.t / 3600)}h${String(Math.floor(s.t / 60) % 60).padStart(2, '0')} · ${new Date(s.date).toLocaleString('fr-FR')}` : '— vide, comme le regard d\'un député à 3 h du matin —'; p.append(btn((k === 'auto' ? 'Auto' : k) + ' : ' + d, () => { if (sv) { if (G.busy) { toast('Pas pendant une scène !'); return; } LS.set(k, snapshot()); slots(true); toast('Partie sauvegardée'); } else if (s) { menu(false); loadState(s); } }, 'slotb')); } p.append(btn('Retour', () => G.started ? menu(true) : menu(false))); }); }
  function options() {
    panel('Options', p => {
      const sl = (n, k, mn, mxx, st) => { const d = el('label', 'opt', `<span>${n}</span>`), i = el('input'); i.type = 'range'; i.min = mn; i.max = mxx; i.step = st; i.value = G.opts[k]; i.oninput = () => { G.opts[k] = +i.value; LS.set('opts', G.opts); audioVol(); }; d.append(i); p.append(d); }; sl('Musique', 'music', 0, 1, .05); sl('Bruitages', 'sfx', 0, 1, .05); sl('Voix', 'voice', 0, 1, .05); sl('Vitesse des dialogues', 'speed', .5, 2.5, .1);
      const bas = (n, lit, f) => { const b = btn('', () => { f(); b.innerHTML = n + ' : <b>' + lit() + '</b>'; }); b.innerHTML = n + ' : <b>' + lit() + '</b>'; p.append(b); };
      bas('Se servir d\'un objet', () => G.opts.clicPrise ? 'un clic pour le prendre, un clic pour l\'utiliser' : 'en le faisant glisser', () => { G.opts.clicPrise = G.opts.clicPrise ? 0 : 1; LS.set('opts', G.opts); });
      bas('Voix des personnages', () => G.opts.enreg !== 0 ? 'comédiens de synthèse' : 'babillage', () => { G.opts.enreg = G.opts.enreg !== 0 ? 0 : 1; LS.set('opts', G.opts); });
      bas('Décors et personnages animés', () => anim() ? 'oui' : 'non', () => { const a = anim(); vieLente = false; vieN = vieMoy = 0; G.opts.vie = a ? 0 : 1; LS.set('opts', G.opts); });
      if (G.started && G.s) { bas('Difficulté', () => EASY() ? 'Tranquille' : 'Corsée', () => { G.s.mode = EASY() ? 'c' : 't'; }); bas('Version longue', () => G.s.long ? 'oui' : 'non', () => { G.s.long = G.s.long ? 0 : 1; }); }
      p.append(btn('Plein écran', fs), btn('Commandes', commandes), btn('Retour', () => G.started ? menu(true) : menu(false)));
    });
  }
  function commandes() { panel('Commandes', p => { p.append(el('div', 'tab', [['Survoler', 'lire la pensée de Gontran'], ['Clic gauche', 'faire ce qu\'il pense en premier'], ['Clic droit', 'faire ce qu\'il pense en second'], ['Clic gauche maintenu', 'marcher vers le curseur'], ['Double-clic', 'courir ; sur une sortie, passer tout de suite'], ['Sac (I ou molette)', 'faire glisser un objet sur un autre, ou dans la scène'], ['Flèches', 'marcher'], ['Tab', 'montrer tout ce qui s\'utilise'], ['L, H, C', 'liste, indices, cartes de quiz'], ['Espace, Échap', 'réplique suivante, passer la scène'], ['Manette', 'stick pour marcher, A et X pour agir, LB/RB pour viser, Y pour le sac (A : prendre, X et RB : examiner), LT pour tout montrer, Select pour la liste']].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join(''))); p.append(btn('Retour', options)); }); }
  function logv() { panel('Dialogues récents', p => { const d = el('div', 'log'); for (const [n, t] of G.log.slice(-80)) { const q = el('p'); const b = el('b'); b.textContent = n + ' : '; q.append(b, document.createTextNode(t)); d.append(q); } p.append(d, btn('Retour', () => menu(true))); setTimeout(() => d.scrollTop = 1e6, 0); }); }
  function hintMenu() { const L = HINTS.filter(h => h.when() && !h.done()); panel('☎ Tonton Gérard, assistance pirate (0,49 €/min)', p => { p.append(el('p', 'help', L.length ? '« Alors mon grand, tu bloques sur quoi ? » (3 indices par énigme, du subtil au honteux)' : '« Là tu n’as besoin de personne, mon grand. Explore, parle aux gens, touche à tout. »')); for (const h of L) p.append(btn(h.title + ` <small>(${G.s.hint[h.id] || 0}/${h.lines.length})</small>`, () => hint(h))); p.append(btn('Raccrocher', () => menu(false))); }); }
  function hint(h) { const n = Math.min(h.lines.length, (G.s.hint[h.id] || 0) + 1); G.s.hint[h.id] = n; panel('☎ ' + h.title, p => { for (let i = 0; i < n; i++) p.append(el('p', 'hintl', (i + 1) + '. ' + h.lines[i])); if (n < h.lines.length) p.append(btn('Encore un indice…', () => hint(h))); p.append(btn('Autre question', hintMenu), btn('Raccrocher', () => menu(false))); }); }
  function lignes(p, a) { for (const l of listeActe(a)) { const f = l[3](), d = el('div', 'tache n' + (a === 1 && !F.cerfa && l[4] ? 1 : l[4] || 0) + (f ? ' fait' : '')); d.innerHTML = '<i></i>'; d.append(el('span', '', l[1])); p.append(d); } }
  function liste() { panel('Choses à faire', p => { lignes(p, G.s.act); if (G.s.act > 1) p.append(el('p', 'avant', 'Déjà fait : ' + ['', 'devenir pirate', 'réunir quatre quarts', 's\'évader d\'un séminaire', 'lire le sens de la vie'].slice(1, G.s.act).join(', ') + '.')); p.append(btn('Ranger la liste', () => menu(false), 'pbtn')); }, 'papier'); }
  function cartes() { panel(`Poursuites Judiciaires · ${G.s.cq.length}/${QUIZ.length}`, p => { const d = el('div', 'grille'); QUIZ.forEach((q, i) => { const ok = G.s.cq.includes(i), c = el('div', 'qc' + (ok ? ' ok' : ''), ok ? '' : '?'); if (ok) { c.append(el('b', '', q[1][q[2]])); c.title = q[0]; } d.append(c); }); const r = [...RANGS].reverse().find(x => G.s.cq.length >= x[0]); p.append(el('p', 'help', r ? `Grade actuel : « ${r[1]} ».` : 'Des cartes brillantes traînent dans les décors. Une bonne réponse, et elle est à vous.'), d, btn('Ranger les cartes', () => menu(false))); }, 'large'); }
  function question(Q, O, ok, com) { return new Promise(r => { let fini = -1; G.question = true; panel('', p => { p.append(el('div', 'qh', 'Poursuites Judiciaires'), el('p', 'qq', Q)); O.forEach((o, i) => { const b = btn(`${i + 1}. ${o}`, () => { if (fini >= 0) return; fini = i; $$('.rep').forEach((q, k) => { q.classList.add(k === ok && i === ok ? 'bon' : k === i ? 'faux' : 'gris'); }); p.append(el('p', 'com', i === ok ? com : 'Mauvaise réponse. La carte se consume lentement, avec mépris.'), btn(i === ok ? 'Encadrer la carte' : 'Assumer', () => menu(false), 'suite')); if (G.pad) $('.suite').focus(); }, 'rep'); p.append(b); }); }, 'quiz', () => { G.question = false; r(fini); }); }); }
  function album(i, retour) { const s = etatAlbum(), L = ALBUM.filter(a => a[2](s)); i = Math.max(0, Math.min(L.length - 1, i)); const a = L[i]; panel('', p => { const im = el('div', 'photo'); im.style.backgroundImage = `url(assets/${a[0]}.webp)`; p.append(im, el('h3', '', a[1]), el('p', 'leg', typeof a[3] === 'function' ? a[3]() : a[3])); const n = el('div', 'nav'); const x = btn('◀', () => album(i - 1, retour)), y = btn('▶', () => album(i + 1, retour)); x.disabled = !i; y.disabled = i === L.length - 1; n.append(x, btn(`Fermer l'album (${i + 1}/${L.length})`, retour), y); p.append(n); }, 'album'); }
  function nouvelle() { let long = false; panel('Nouvelle partie', p => { const c = (m, t, d) => { const b = btn(`<b>${t}</b><span>${d}</span>`, () => { menu(false); title(false); startGame(m, long); }, 'mode'); p.append(b); }; c('t', 'Tranquille', 'Des énigmes raccourcies, et l\'objet s\'illumine quand il peut servir. Pour ceux qui ont une vie, des enfants, ou les deux.'); c('c', 'Corsée', 'Toutes les énigmes, dans leur jus. Pour ceux qui ont connu les lignes d\'aide surtaxées.'); const v = btn('', () => { long = !long; maj(); }); const maj = () => v.innerHTML = `${long ? '☑' : '☐'} Version longue : les répliques que le producteur voulait couper`; maj(); p.append(v, btn('Retour', () => menu(false))); }); }
  function precedemment() { const s = etatAlbum(), L = ALBUM.filter(a => a[2](s) && a[0] !== 'title'), a = L[L.length - 1]; panel('Précédemment, dans ma vie', p => { if (a) p.append(el('p', 'leg', a[3])); lignes(p, G.s.act); p.append(btn('Reprendre', () => menu(false), 'pbtn')); }, 'papier'); }
  let tto; function toast(t) { const d = $('#toast'); d.textContent = t; d.style.opacity = 1; clearTimeout(tto); tto = setTimeout(() => d.style.opacity = 0, 1900); }
  function choices(opts, cb) { const c = $('#choices'); c.innerHTML = ''; if (!opts) { c.style.display = 'none'; return; } c.style.display = 'block'; opts.forEach((o, i) => { const b = el('button', 'choice'); b.append(el('i', '', i + 1), document.createTextNode(o)); b.onclick = e => { e.stopPropagation(); audioStart(); sfx('click'); cb(i); }; c.append(b); }); if (G.pad) c.firstChild.focus(); }
  function title(on) { G.titre = on; $('#title').style.display = on ? 'block' : 'none'; if (!on) return; const b = $('#tmenu'); b.innerHTML = ''; const a = LS.get('auto'); if (a) b.append(btn('Continuer', async () => { await loadState(a); if (Date.now() - a.date > 6 * 36e5 && a.act > 0) precedemment(); }, 'big')); b.append(btn('Nouvelle partie', nouvelle, 'big'), btn('Charger', () => slots(false), 'big'), btn('Album', () => album(0, () => menu(false)), 'big'), btn('Options', options, 'big'), btn('À propos', () => panel('À propos', p => { p.append(el('p', 'help', CREDITS_SHORT)); p.append(btn('Retour', () => menu(false))); }), 'big')); }
  return { vif: () => $('#title').classList.add('vif'), muet: b => document.body.classList.toggle('muet', b), init, inv, sentence, choices, menu, title, toast, hintMenu, liste, cartes, question, album, tick, fly, sac, precedemment, busy(b) { stage.classList.toggle('busy', b); if (b) { sac(false); G.hover = null; sentence(); } else { if (performance.now() - passe < 1500) passe = performance.now(); focusT = null; if (G.pad && G.room && !G.room.noHero) proche(); else survol(); } }, show(v) { $('#ui').style.display = v ? 'block' : 'none'; if (!v) sac(false); }, loading(v) { $('#loading').style.display = v ? 'block' : 'none'; } };
})();
