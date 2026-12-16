// Sameer Shaw portfolio, v2 motion layer. Every page is complete without this file.
// Safety rules for anything added here are at the top of assets/css/site.css.
(() => {
  const root = document.documentElement;
  const isFull = () => root.classList.contains('motion');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---- Motion button: remembered; flips the page between full and gentle motion without reloading ---- */
  const btn = $('.mbtn');
  let onMotionChange = () => {};
  if (btn) {
    const txt = $('.mtxt', btn);
    const sync = () => { const off = root.classList.contains('paused'); btn.setAttribute('aria-pressed', off); txt.textContent = off ? 'Motion off' : 'Motion on'; };
    btn.addEventListener('click', () => {
      const off = !root.classList.contains('paused');
      root.classList.toggle('paused', off);
      root.classList.toggle('motion', !off); root.classList.toggle('motion-lite', off);
      try { localStorage.setItem('motion-off', off ? '1' : '0'); } catch (e) {}
      sync(); onMotionChange();
    });
    sync();
  }

  /* ---- Split the hero name into letters and the red headline into words ---- */
  const nameH1 = $('.name h1');
  const mailSpan = $('.mail span');
  if (mailSpan) { const t = mailSpan.textContent; mailSpan.closest('a').setAttribute('aria-label', t); mailSpan.innerHTML = [...t].map((c, i) => `<span class="ch" aria-hidden="true" style="--c:${i}">${c}</span>`).join(''); }
  if (nameH1) nameH1.innerHTML = [...nameH1.textContent].map((c, i) => c === ' ' ? ' ' : `<span class="ch" aria-hidden="true" style="--c:${i}">${c}</span>`).join('');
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

  /* ---- Fit giant lines to the full width ---- */
  const fit = () => $$('[data-fit]').forEach(el => {
    const keep = el.style.animation; el.style.animation = 'none';
    el.style.fontSize = '100px';
    const cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const r = document.createRange(); r.selectNodeContents(el);
    el.style.fontSize = (100 * (el.parentElement.clientWidth - pad) / r.getBoundingClientRect().width * 0.99) + 'px';
    el.style.animation = keep;
  });
  /* ---- Archivo names widen on hover to exactly fill their column: measure narrow and wide, interpolate ---- */
  const fill = () => $$('.row h3 > span, .next strong').forEach(sp => {
    const room = (sp.closest('h3') || sp.parentElement).clientWidth * 0.97, keep = sp.style.transition;
    sp.style.transition = 'none';
    sp.style.fontStretch = '72%'; const a = sp.getBoundingClientRect().width;
    sp.style.fontStretch = '125%'; const b = sp.getBoundingClientRect().width;
    sp.style.fontStretch = ''; void sp.offsetWidth; sp.style.transition = keep;
    sp.style.setProperty('--fill', Math.max(72, Math.min(125, 72 + (room - a) / (b - a) * 53)).toFixed(1) + '%');
  });
  const layout = () => { fit(); fill(); };
  document.fonts.ready.then(layout); new ResizeObserver(layout).observe(document.body);

  /* ---- Decode effect on mono labels: short, small, never repeats on its own ---- */
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_<>#';
  const scr = el => {
    if (!isFull() || el._run || el.children.length) return;
    const final = el.textContent; el._run = true; el.setAttribute('aria-label', final);
    let f = 0; const total = Math.min(14, final.length + 4);
    const id = setInterval(() => {
      f++; const done = Math.floor(final.length * f / total);
      el.textContent = [...final].map((c, i) => i < done || c === ' ' ? c : glyphs[(Math.random() * glyphs.length) | 0]).join('');
      if (f >= total) { clearInterval(id); el.textContent = final; el._run = false; }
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
    const colors = () => { const c = getComputedStyle(root); INK = c.getPropertyValue('--ink').trim(); RED = c.getPropertyValue('--red').trim(); K = dark.matches ? 0.8 : 1; };
    colors(); dark.addEventListener('change', () => { colors(); drawFrame(); });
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
    hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; if (!isFull()) { px = tx; py = ty; drawFrame(); } });
    hero.addEventListener('pointerleave', () => { tx = ty = -1e4; if (!isFull()) { px = py = -1e4; drawFrame(); } });
    hero.addEventListener('click', e => { if (e.target.closest('a,button')) return; const b = cv.getBoundingClientRect(); if (isFull()) waves.push({ x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }); });
    new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; if (running) requestAnimationFrame(draw); }).observe(hero);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(draw); });
    onMotionChange = () => { if (isFull()) requestAnimationFrame(draw); else drawFrame(); };
    drawFrame(); requestAnimationFrame(draw);
  }

  /* ---- Demo loops: play only in full motion and only while on screen; otherwise poster + controls ---- */
  const vids = $$('.demo video');
  if (vids.length) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target; v._seen = e.isIntersecting;
      if (isFull() && e.isIntersecting) v.play().catch(() => {}); else if (isFull()) v.pause();
    }), { threshold: .5 });
    const syncVids = () => vids.forEach(v => {
      if (isFull()) { v.removeAttribute('controls'); v.preload = 'auto'; if (v._seen) v.play().catch(() => {}); }
      else { v.pause(); v.setAttribute('controls', ''); }
    });
    vids.forEach(v => vio.observe(v));
    syncVids();
    const prev = onMotionChange; onMotionChange = () => { prev(); syncVids(); };
  }

  /* ---- Work index preview: follows the pointer with a little lag, cross-fades between projects ---- */
  const peek = $('.peek');
  if (peek && fine) {
    let x = 0, y = 0, gx = 0, gy = 0, on = false;
    const loop = () => { const k = isFull() ? 0.16 : 1; x += (gx - x) * k; y += (gy - y) * k; peek.style.transform = `translate(${x + 28}px,${y - peek.offsetHeight / 2}px)`; if (on) requestAnimationFrame(loop); };
    $$('.row a').forEach(a => {
      a.addEventListener('pointerenter', e => { peek.dataset.k = a.dataset.k; gx = e.clientX; gy = e.clientY; if (!on) { x = gx; y = gy; } peek.classList.add('on'); on = true; requestAnimationFrame(loop); });
      a.addEventListener('pointermove', e => { gx = e.clientX; gy = e.clientY; });
      a.addEventListener('pointerleave', () => { peek.classList.remove('on'); on = false; });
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
    menu.innerHTML = `<p class="mm-to" aria-hidden="true">To: ${WHO} &lt;${ADDR}&gt;</p>` +
      opts.map(([t, h, web]) => `<a role="menuitem" href="${h}"${web ? ' target="_blank" rel="noopener noreferrer"' : ''}><span>${t}</span><span aria-hidden="true">${web ? 'new tab' : 'app'}</span></a>`).join('') +
      `<button role="menuitem" type="button" class="mm-copy"><span>Copy address</span><span class="mm-ok" aria-live="polite"></span></button>`;
    document.body.append(menu);
    const items = () => $$('[role=menuitem]', menu);
    let owner = null;
    const close = refocus => {
      if (menu.hidden) return;
      menu.hidden = true; menu.classList.remove('on');
      if (owner) { owner.setAttribute('aria-expanded', 'false'); if (refocus) owner.focus(); }
      owner = null;
    };
    const open = (a, e) => {
      owner = a; a.setAttribute('aria-expanded', 'true'); menu.hidden = false;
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
      else if (e.key === 'Tab') close(false);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); close(true); } });
    document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !mails.includes(e.target.closest('a'))) close(false); });
    addEventListener('resize', () => close(false));
    addEventListener('scroll', () => close(false), { passive: true });
  }
})();
