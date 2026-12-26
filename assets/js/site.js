// Sameer Shaw portfolio, v2 motion layer. Every page is complete without this file.
// Safety rules for anything added here are at the top of assets/css/site.css.
(() => {
  const root = document.documentElement;
  const isFull = () => root.classList.contains('motion');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---- Theme preference (Auto / Light / Dark), persisted in localStorage ---- */
  const applyTheme = mode => {
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode);
    else root.removeAttribute('data-theme');
  };
  let savedTheme = 'auto';
  try { savedTheme = localStorage.getItem('theme') || 'auto'; } catch (e) {}
  applyTheme(savedTheme);

  /* ---- Mark intro animations done so toggling Motion never hides & replays hero ---- */
  setTimeout(() => root.classList.add('intro-done'), 2400);

  /* ---- Motion button: remembered; flips the page between full and gentle motion without reloading ---- */
  const btn = $('.mbtn');
  let onMotionChange = () => {};
  const cancelScrambles = new Set();
  if (btn) {
    const txt = $('.mtxt', btn);
    const sync = () => {
      const off = !root.classList.contains('motion');
      btn.setAttribute('aria-pressed', String(off));
      btn.setAttribute('aria-label', off ? 'Animations paused. Click to enable motion.' : 'Animations active. Click to pause motion.');
      txt.textContent = off ? 'Motion off' : 'Motion on';
    };
    btn.addEventListener('click', () => {
      root.classList.add('intro-done');
      const off = root.classList.contains('motion');
      root.classList.toggle('paused', off);
      root.classList.toggle('motion', !off); root.classList.toggle('motion-lite', off);
      try {
        localStorage.setItem('motion-off', off ? '1' : '0');
        sessionStorage.setItem('motion', off ? 'lite' : 'full');
      } catch (e) {}
      if (off) cancelScrambles.forEach(fn => fn());
      sync(); onMotionChange();
    });
    sync();
  }

  /* ---- Split the hero name into letters and the red headline into words ---- */
  const makeCharSpans = (el, text) => {
    const f = document.createDocumentFragment();
    [...text].forEach((c, i) => {
      if (c === ' ') { f.append(' '); return; }
      const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--c', i); s.textContent = c; f.append(s);
    });
    el.replaceChildren(f);
  };
  const nameH1 = $('.name h1');
  const mailSpan = $('.mail span');
  if (mailSpan) { const t = mailSpan.textContent; mailSpan.closest('a').setAttribute('aria-label', t); makeCharSpans(mailSpan, t); }
  if (nameH1) makeCharSpans(nameH1, nameH1.textContent);
  $$('[data-split]').forEach(h => {
    let w = 0;
    [...h.childNodes].forEach(n => {
      const wrap = inner => { const o = document.createElement('span'); o.className = 'w'; inner.style.setProperty('--w', w++); o.append(inner); return o; };
      if (n.nodeType === 1 && n.hasAttribute('data-words')) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { f.append(p); return; } const i = document.createElement('span'); i.className = n.className; i.textContent = p; f.append(wrap(i)); });
        n.replaceWith(f); return;
      }
      if (n.nodeType !== 3) { const i = document.createElement('span'); n.replaceWith(wrap(i)); i.append(n); return; }
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { f.append(p); return; } const i = document.createElement('span'); i.textContent = p; f.append(wrap(i)); });
      n.replaceWith(f);
    });
  });

  /* ---- Fit giant lines to the full width (with balanced ceiling on short case-study titles) ---- */
  const fit = () => $$('[data-fit]').forEach(el => {
    const isCs = !!el.closest('.cs-title');
    const prev = parseFloat(el.style.fontSize) || 0;
    const keep = el.style.animation;
    if (!root.classList.contains('intro-done')) el.style.animation = 'none';
    el.style.fontSize = '100px';
    const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const r = document.createRange(); r.selectNodeContents(el);
    const rw = r.getBoundingClientRect().width, avail = el.parentElement.clientWidth - pad;
    if (rw > 0 && avail > 0) {
      let sz = 100 * avail / rw * 0.99;
      if (isCs) sz = Math.min(sz, Math.max(72, Math.min(220, innerWidth * 0.155)));
      el.style.fontSize = sz.toFixed(2) + 'px';
    } else if (prev) {
      el.style.fontSize = prev + 'px';
    }
    if (!root.classList.contains('intro-done')) el.style.animation = keep;
  });
  /* ---- Archivo names widen on hover to exactly fill their column: measure narrow and wide, interpolate ---- */
  const fill = () => $$('.row h3 > span, .next strong').forEach(sp => {
    const room = (sp.closest('h3') || sp.parentElement).clientWidth * 0.97, keep = sp.style.transition;
    sp.style.transition = 'none';
    sp.style.fontStretch = '72%'; const a = sp.getBoundingClientRect().width;
    sp.style.fontStretch = '125%'; const b = sp.getBoundingClientRect().width;
    sp.style.fontStretch = ''; void sp.offsetWidth; sp.style.transition = keep;
    if (b - a > 0.5) sp.style.setProperty('--fill', Math.max(72, Math.min(125, 72 + (room - a) / (b - a) * 53)).toFixed(1) + '%');
  });
  const layout = () => { fit(); fill(); };
  document.fonts.ready.then(layout); new ResizeObserver(layout).observe(document.body);

  /* ---- Decode effect on mono labels: short, small, never repeats on its own ---- */
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_<>#';
  const scr = el => {
    if (!isFull() || el._run || el.children.length) return;
    const final = el.textContent; el._run = true;
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = final;
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true'); vis.textContent = final;
    el.replaceChildren(sr, vis);
    let f = 0; const total = Math.min(14, final.length + 4);
    let id = 0;
    const stop = () => { clearInterval(id); cancelScrambles.delete(stop); el.textContent = final; el._run = false; };
    cancelScrambles.add(stop);
    id = setInterval(() => {
      if (!isFull()) { stop(); return; }
      f++; const done = Math.floor(final.length * f / total);
      vis.textContent = [...final].map((c, i) => i < done || c === ' ' ? c : glyphs[(Math.random() * glyphs.length) | 0]).join('');
      if (f >= total) stop();
    }, 45);
  };
  if (fine) $$('[data-scr]').forEach(el => el.addEventListener('pointerenter', () => scr(el)));
  setTimeout(() => $$('.meta [data-scr], .cs-top [data-scr]').forEach((el, i) => setTimeout(() => scr(el), i * 150)), 250);

  /* ---- Reveal on view. After a page transition everything is shown at once so titles have a place to land ---- */
  const revealTargets = $$('[data-rv], [data-split], .head, .head .lab, .contact > .lab, .take .lab, .cs-sec > .lab, .mail');
  if (root.classList.contains('vt-in')) revealTargets.forEach(el => el.classList.add('in'));
  addEventListener('pagereveal', e => { if (e.viewTransition) revealTargets.forEach(el => el.classList.add('in')); });
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); rio.unobserve(e.target);
    if (e.target.matches('.lab')) setTimeout(() => scr(e.target), 200);
    else $$('[data-scr]', e.target).forEach((l, i) => setTimeout(() => scr(l), 250 + i * 120));
  }), { rootMargin: '0px 0px -10% 0px' });
  revealTargets.forEach(el => rio.observe(el));

  /* ---- Red section: "checked twice" is scanned twice, then marked done; then the signal runs the pipeline ---- */
  const chip = $('.take h2 .chip');
  if (chip) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (!isFull()) { chip.classList.add('done'); return; }
    setTimeout(() => { chip.classList.add('scanning'); $('.scan', chip).addEventListener('animationend', () => chip.classList.add('done'), { once: true }); }, 900);
  }, { threshold: .6 }).observe(chip.closest('h2'));
  $$('.pipeline').forEach(ol => {
    [...ol.children].forEach((li, i) => li.style.setProperty('--i', i));
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { ol.setAttribute('data-run', ''); o.disconnect(); } }, { threshold: .5 }).observe(ol);
  });

  /* ---- Attention field (home hero). Rows = query tokens, columns = context, square size = attention weight.
     Safety caps: mid-tone cells (alpha <= .55), slow drift, red only at peaks and faded in, dims when scrolled away. ---- */
  const cv = $('.field');
  if (cv) {
    const cx = cv.getContext('2d');
    let INK, RED, K = 1;                                                     // K: contrast cap, lower in dark mode (light cells on dark read stronger)
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const isDark = () => { const t = root.getAttribute('data-theme'); return t === 'dark' || (t !== 'light' && dark.matches); };
    const colors = () => { const c = getComputedStyle(root); INK = c.getPropertyValue('--ink').trim(); RED = c.getPropertyValue('--red').trim(); K = isDark() ? 0.8 : 1; };
    colors(); dark.addEventListener('change', () => { colors(); drawFrame(); });
    addEventListener('themechange', () => { colors(); drawFrame(); });
    let W, H, C, cols, rows, t = Math.random() * 10, running = true, last = 0;
    const born = performance.now();
    let tx = -1e4, ty = -1e4, px = -1e4, py = -1e4, waves = [];
    const keys = Array.from({ length: 9 }, () => Math.random());
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; C = Math.max(18, Math.round(Math.min(W, 1600) / 64)); cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); cols = Math.ceil(W / C); rows = Math.ceil(H / C); };
    const weight = (i, j, now) => {
      const u = i / cols, v = j / rows;
      let a = Math.exp(-Math.pow((u - v * 0.9 - 0.05 - 0.04 * Math.sin(t * 0.4 + v * 6)) * 7, 2));            // tokens attend near themselves
      for (let k = 0; k < keys.length; k++) a += 0.55 * Math.exp(-Math.pow((u - keys[k]) * 60, 2)) * (0.5 + 0.5 * Math.sin(t * 0.7 + k + v * 4)); // key context columns
      a += 0.09 * (Math.sin(u * 23 + t) * Math.sin(v * 17 - t * 0.8) + 1);                                  // background texture
      const dx = (i * C - px) / C, dy = (j * C - py) / C, d = Math.hypot(dx, dy);
      a += 1.05 * Math.exp(-d * d / 26);                                                                      // the pointer is a query
      for (const w of waves) { const r = (now - w.t) / 1000 * 26, k = Math.hypot((i * C - w.x) / C, (j * C - w.y) / C) - r; a += 0.7 * Math.exp(-k * k / 6) * Math.max(0, 1 - r / 70); }
      return a;
    };
    const drawFrame = (now = performance.now()) => {
      const boot = isFull() ? Math.min(1, (now - born) / 1400) : 1;
      px += (tx - px) * 0.18; py += (ty - py) * 0.18;
      if (Math.abs(tx - px) > 2000) { px = tx; py = ty; }
      waves = waves.filter(w => now - w.t < 2800);
      cx.clearRect(0, 0, W, H);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const reveal = Math.max(0, Math.min(1, boot * 2.2 - (i / cols + j / rows) * 0.6));                    // diagonal boot sweep
        if (!reveal) continue;
        const a = Math.min(1, weight(i, j, now) * 0.62) * reveal;
        if (a < 0.12) continue;
        const s = Math.max(1.5, a * C * 0.86), x = i * C + (C - s) / 2, y = j * C + (C - s) / 2;
        cx.globalAlpha = (0.1 + a * 0.45) * K; cx.fillStyle = INK; cx.fillRect(x, y, s, s);
        const r = (a - 0.84) / 0.14;                                                                          // red fades in over a band
        if (r > 0) { cx.globalAlpha = Math.min(1, r) * 0.9 * K; cx.fillStyle = RED; cx.fillRect(x, y, s, s); }
      }
      cx.globalAlpha = 1;
    };
    const draw = now => {
      if (!running || !isFull()) return;
      if (now - last > 33) { last = now; t += 0.03; drawFrame(now); }
      requestAnimationFrame(draw);
    };
    size(); new ResizeObserver(() => { size(); drawFrame(); }).observe(cv);
    const hero = $('.hero');
    hero.addEventListener('pointermove', e => { if (!isFull()) return; const b = cv.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; });
    hero.addEventListener('pointerleave', () => { tx = ty = -1e4; if (!isFull()) { px = py = -1e4; } });
    hero.addEventListener('click', e => { if (e.target.closest('a,button')) return; const b = cv.getBoundingClientRect(); if (isFull()) waves.push({ x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }); });
    new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; if (running) requestAnimationFrame(draw); }).observe(hero);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(draw); });
    onMotionChange = () => { if (isFull()) requestAnimationFrame(draw); else drawFrame(); };
    drawFrame(); requestAnimationFrame(draw);
  }

  /* ---- Demo loops: play in full motion when on screen; restore controls automatically if autoplay is blocked ---- */
  const vids = $$('.demo video');
  if (vids.length) {
    const tryPlay = v => {
      v.preload = 'auto';
      const p = v.play();
      if (p && p.catch) p.catch(() => v.setAttribute('controls', ''));
    };
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target; v._seen = e.isIntersecting;
      if (isFull() && e.isIntersecting) tryPlay(v);
      else if (isFull()) v.pause();
    }), { threshold: .25 });
    const syncVids = () => vids.forEach(v => {
      if (isFull()) { if (v._seen) tryPlay(v); }
      else { v.pause(); v.setAttribute('controls', ''); }
    });
    vids.forEach(v => {
      v.addEventListener('playing', () => { if (isFull() && !v.matches(':hover')) v.removeAttribute('controls'); });
      v.addEventListener('pointerenter', () => v.setAttribute('controls', ''));
      v.addEventListener('pointerleave', () => { if (isFull() && !v.paused) v.removeAttribute('controls'); });
      vio.observe(v);
    });
    syncVids();
    const prev = onMotionChange; onMotionChange = () => { prev(); syncVids(); };
  }

  /* ---- Copy buttons on code blocks ---- */
  $$('pre.code').forEach(pre => {
    const wrap = document.createElement('div'); wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre); wrap.append(pre);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'code-copy';
    b.textContent = 'Copy'; b.setAttribute('aria-label', 'Copy code snippet');
    b.addEventListener('click', async () => {
      const text = pre.textContent.trim();
      try { await navigator.clipboard.writeText(text); }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
        document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove();
      }
      b.textContent = 'Copied';
      clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = 'Copy'; }, 1800);
    });
    wrap.append(b);
  });

  /* ---- Subtle theme toggle in footer (Auto / Light / Dark) ---- */
  const footLinks = $('.foot-links');
  if (footLinks) {
    const modes = ['auto', 'light', 'dark'];
    const tbtn = document.createElement('button'); tbtn.type = 'button'; tbtn.className = 'theme-btn';
    const syncTheme = () => {
      const cur = root.getAttribute('data-theme') || 'auto';
      tbtn.textContent = 'Theme: ' + cur;
      tbtn.setAttribute('aria-label', `Color theme is ${cur}. Click to switch.`);
    };
    tbtn.addEventListener('click', () => {
      const cur = root.getAttribute('data-theme') || 'auto';
      const next = modes[(modes.indexOf(cur) + 1) % modes.length];
      applyTheme(next);
      try { if (next === 'auto') localStorage.removeItem('theme'); else localStorage.setItem('theme', next); } catch (e) {}
      syncTheme();
      dispatchEvent(new Event('themechange'));
    });
    syncTheme();
    footLinks.prepend(tbtn);
  }

  /* ---- Work index preview: follows the pointer with a little lag, cross-fades between projects ---- */
  const peek = $('.peek');
  if (peek && fine) {
    let x = 0, y = 0, gx = 0, gy = 0, on = false;
    const loop = () => { const k = isFull() ? 0.16 : 1; x += (gx - x) * k; y += (gy - y) * k; peek.style.transform = `translate(${x + 28}px,${y - peek.offsetHeight / 2}px)`; if (on) requestAnimationFrame(loop); };
    $$('.row a').forEach(a => {
      const show = (cx, cy) => { peek.dataset.k = a.dataset.k; gx = cx; gy = cy; if (!on) { x = gx; y = gy; } peek.classList.add('on'); on = true; requestAnimationFrame(loop); };
      const hide = () => { peek.classList.remove('on'); on = false; };
      a.addEventListener('pointerenter', e => show(e.clientX, e.clientY));
      a.addEventListener('pointermove', e => { gx = e.clientX; gy = e.clientY; });
      a.addEventListener('pointerleave', hide);
      a.addEventListener('focus', () => {
        if (!a.matches(':focus-visible')) return;
        const r = a.getBoundingClientRect();
        show(Math.min(innerWidth - 440, Math.max(24, r.left + r.width * 0.45)), r.top + r.height / 2);
      });
      a.addEventListener('blur', hide);
    });
  }
  /* ---- Email: a small menu instead of a bare mailto, so a visitor without a mail app still gets a compose window.
     Gmail takes a display name in To; Outlook and mailto get the bare address. Web options open in a new tab. ---- */
  const ADDR = 'shawsameer37@gmail.com', WHO = 'Sameer Shaw';
  const mails = $$('a[href^="mailto:"]');
  if (mails.length) {
    const menu = document.createElement('div');
    menu.className = 'mailmenu'; menu.id = 'mailmenu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Email Sameer'); menu.hidden = true;
    const opts = [
      ['Gmail', `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(`${WHO} <${ADDR}>`)}`, true],
      ['Outlook', `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(ADDR)}`, true],
      ['Default mail app', `mailto:${ADDR}`, false]
    ];
    const to = document.createElement('p'); to.className = 'mm-to'; to.setAttribute('aria-hidden', 'true'); to.textContent = `To: ${WHO} <${ADDR}>`;
    menu.append(to);
    opts.forEach(([t, h, web]) => {
      const link = document.createElement('a'); link.setAttribute('role', 'menuitem'); link.href = h;
      if (web) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      const s1 = document.createElement('span'); s1.textContent = t;
      const s2 = document.createElement('span'); s2.setAttribute('aria-hidden', 'true'); s2.textContent = web ? 'new tab' : 'app';
      link.append(s1, s2); menu.append(link);
    });
    const cp = document.createElement('button'); cp.setAttribute('role', 'menuitem'); cp.type = 'button'; cp.className = 'mm-copy';
    const c1 = document.createElement('span'); c1.textContent = 'Copy address';
    const c2 = document.createElement('span'); c2.className = 'mm-ok'; c2.setAttribute('aria-live', 'polite');
    cp.append(c1, c2); menu.append(cp);
    document.body.append(menu);
    const items = () => $$('[role=menuitem]', menu);
    let owner = null, openY = 0;
    const close = refocus => {
      if (menu.hidden) return;
      menu.hidden = true; menu.classList.remove('on');
      if (owner) { owner.setAttribute('aria-expanded', 'false'); if (refocus) owner.focus(); }
      owner = null;
    };
    const open = (a, e) => {
      owner = a; openY = scrollY; a.setAttribute('aria-expanded', 'true'); menu.hidden = false;
      const r = a.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
      let x = e && e.detail && r.width > 480 ? e.clientX - 24 : r.left;      // wide targets (the big address): open at the pointer
      x = Math.max(8, Math.min(x, innerWidth - mw - 8));
      let y = r.bottom + 6, up = false;
      if (y + mh > innerHeight - 8) { y = Math.max(8, r.top - mh - 6); up = true; }
      menu.style.left = x + 'px'; menu.style.top = y + 'px';
      menu.style.transformOrigin = `${up ? 'bottom' : 'top'} left`;
      requestAnimationFrame(() => menu.classList.add('on'));
      items()[0].focus();
    };
    mails.forEach(a => {
      a.setAttribute('aria-haspopup', 'menu'); a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'mailmenu');
      a.addEventListener('click', e => { e.preventDefault(); const same = owner === a; close(same); if (!same) open(a, e); });
    });
    const copy = async () => {
      const ok = $('.mm-ok', menu);
      try { await navigator.clipboard.writeText(ADDR); ok.textContent = 'Copied'; }
      catch (err) {
        const ta = document.createElement('textarea'); ta.value = ADDR; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
        document.body.append(ta); ta.select(); let done = false; try { done = document.execCommand('copy'); } catch (e2) {} ta.remove();
        ok.textContent = done ? 'Copied' : ADDR;
      }
      clearTimeout(copy.t); copy.t = setTimeout(() => { ok.textContent = ''; }, 1800);
    };
    menu.addEventListener('click', e => {
      const t = e.target.closest('[role=menuitem]'); if (!t) return;
      if (t.classList.contains('mm-copy')) { copy(); return; }
      setTimeout(() => close(false), 0);
    });
    menu.addEventListener('keydown', e => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
      else if (e.key === 'Tab') close(true);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); close(true); } });
    document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !mails.includes(e.target.closest('a'))) close(false); });
    addEventListener('resize', () => close(false));
    addEventListener('scroll', () => { if (!menu.hidden && Math.abs(scrollY - openY) > 8) close(false); }, { passive: true });
  }
})();
