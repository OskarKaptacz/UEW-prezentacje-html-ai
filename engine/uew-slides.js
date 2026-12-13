/* ============================================================================
   UEW-prezentacje-html-ai — Silnik interakcji, animacji i wykresów SVG (v2)
   Licencja: MIT | Czysty Vanilla JS, zero zewnętrznych bibliotek.
   ============================================================================ */
(function (global) {
  'use strict';

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const easeIO = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

  /* ---------- Polskie formatowanie liczb ---------- */
  const format = {
    num(v, dec = 0, thousands = true) {
      const s = Number(v).toFixed(dec).replace('.', ',');
      if (!thousands) return s;
      const [a, b] = s.split(',');
      const aSpaced = a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
      return b !== undefined ? `${aSpaced},${b}` : aSpaced;
    },
    int: v => format.num(Math.round(v), 0, true),
    hrs: v => `${format.int(v)}\u00A0h`,
    pct: (v, dec = 0) => `${format.num(v, dec, false)}%`
  };

  /* ---------- Planer animacji (czyszczony przy zmianie slajdu) ---------- */
  let timers = [];
  let rafs = [];
  const later = (fn, ms) => {
    const id = setTimeout(fn, RM ? 0 : ms);
    timers.push(id);
    return id;
  };
  const clearAll = () => {
    timers.forEach(clearTimeout);
    timers = [];
    rafs.forEach(cancelAnimationFrame);
    rafs = [];
  };
  const tween = (ms, fn, done) => {
    if (RM) { fn(1); if (done) done(); return; }
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      fn(k);
      if (k < 1) rafs.push(requestAnimationFrame(step));
      else if (done) done();
    };
    rafs.push(requestAnimationFrame(step));
  };
  const countUp = (el, to, dec = 0, ms = 950, from = 0, suffix = '') => {
    const useSep = el.dataset.sep !== 'false';
    tween(ms, k => {
      const v = from + (to - from) * easeIO(k);
      el.textContent = format.num(v, dec, useSep) + suffix;
    });
  };

  /* ---------- Rejestr kontrolerów (wykresy, dymki, itp.) ---------- */
  const slideControllers = new WeakMap();
  let uidCounter = 0;

  /* ---------- Automatyczne wykrywanie lokalnych plików UEW ---------- */
  function probeImage(src, onOk) {
    if (!src) return;
    /* W sandboxed iframe (np. podgląd HTML w Microsoft 365 Copilot) brak lokalnych plików względnych */
    if (location.protocol === 'about:' || location.protocol === 'data:' || location.protocol === 'blob:') return;
    const img = new Image();
    img.onload = () => onOk(src);
    img.onerror = () => {};
    img.src = src;
  }

  /* ---------- Dymek czatu z animacją pisania słowo po słowie ---------- */
  function setupStreamBubble(msgEl) {
    const body = msgEl.querySelector('.body');
    if (!body) return null;
    const meta = body.querySelector('.meta');
    const wrap = node => {
      [...node.childNodes].forEach(c => {
        if (c === meta) return;
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const span = document.createElement('span');
            span.className = 'sw';
            span.textContent = w;
            frag.append(span);
          });
          c.replaceWith(frag);
        } else {
          wrap(c);
        }
      });
    };
    wrap(body);
    const words = [...body.querySelectorAll('.sw')];
    const final = () => {
      msgEl.classList.remove('hidden', 'typingb');
      words.forEach(w => w.classList.add('on'));
      if (meta) meta.style.opacity = 1;
    };
    const enter = () => {
      msgEl.classList.add('hidden');
      msgEl.classList.remove('typingb');
      words.forEach(w => w.classList.remove('on'));
      if (meta) meta.style.opacity = 0;
      later(() => { msgEl.classList.remove('hidden'); msgEl.classList.add('typingb'); }, 1500);
      later(() => {
        msgEl.classList.remove('typingb');
        words.forEach((w, i) => later(() => w.classList.add('on'), i * 50));
        if (meta) later(() => { meta.style.opacity = 1; }, words.length * 50 + 180);
      }, 2400);
    };
    return { enter, final };
  }

  /* ==========================================================================
     GOTOWY KOMPONENT: Wykres liniowy SVG z krokami, gradientem i pulsem
     ========================================================================== */
  function lineChart(containerOrId, opts) {
    const root = typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
    if (!root) return null;
    const slide = root.closest('.slide');
    const uid = ++uidCounter;

    const W = opts.width || 1000;
    const H = opts.height || 550;
    const L = 74, R = 44, T = 44, B = 54;
    const iw = W - L - R;
    const ih = H - T - B;
    const labels = opts.labels || [];
    const n = labels.length;
    const yMax = opts.yMax || 60;
    const yStep = opts.yStep || 10;
    const unit = opts.unit !== undefined ? opts.unit : ' h';
    const refSeries = opts.refSeries || null;
    const mainSeries = opts.mainSeries || [];
    const mainStep = opts.mainStep || 1;
    const hiIdx = opts.highlightIndex != null ? opts.highlightIndex : null;
    const hiStep = opts.highlightStep || 2;
    const hiBadge = opts.highlightBadge || '';
    const hiBandLabel = opts.highlightBandLabel || '';

    const x = i => L + (n > 1 ? (iw * i) / (n - 1) : iw / 2);
    const y = v => T + ih * (1 - v / yMax);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.ariaLabel || 'Wykres liniowy'}">`;
    svg += `<defs>
      <linearGradient id="uew-grad-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#192878" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#192878" stop-opacity="0"/>
      </linearGradient>
      <pattern id="uew-hatch-${uid}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="10" stroke="#ececf0" stroke-width="4"/>
      </pattern>
    </defs>`;

    /* Siatka i osie */
    svg += `<g class="svg-grid">`;
    for (let v = 0; v <= yMax; v += yStep) {
      svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"${v === 0 ? ' style="stroke:#62666f;stroke-width:1.6"' : ''}/>`;
    }
    svg += `</g><g class="svg-ax">`;
    for (let v = 0; v <= yMax; v += yStep) {
      svg += `<text x="${L - 14}" y="${y(v) + 5}" text-anchor="end">${v}${unit}</text>`;
    }
    labels.forEach((lab, i) => {
      svg += `<text x="${x(i)}" y="${H - B + 30}" text-anchor="middle" class="${i === hiIdx ? 'hi' : ''}">${lab}</text>`;
    });
    svg += `</g>`;

    /* Pas wyróżnienia na kroku hiStep */
    if (hiIdx != null) {
      const bandW = n > 1 ? Math.min(116, (iw / (n - 1)) * 0.72) : 100;
      svg += `<g class="frag" data-step="${hiStep}">
        <rect class="svg-hi-band" x="${x(hiIdx) - bandW / 2}" y="${T}" width="${bandW}" height="${ih}"/>
        ${hiBandLabel ? `<text x="${x(hiIdx)}" y="${T + 22}" text-anchor="middle" class="svg-note-t" style="fill:#b47a00;font-weight:600">${hiBandLabel}</text>` : ''}
      </g>`;
    }

    /* Seria bazowa / referencyjna (widoczna od startu) */
    if (refSeries && refSeries.length) {
      const rd = 'M' + refSeries.map((v, i) => `${x(i)},${y(v)}`).join(' L');
      svg += `<path class="svg-ref" d="${rd}"/>`;
      refSeries.forEach((v, i) => {
        /* Na punkcie wyróżnionym, gdy refSeries leży poniżej mainSeries, przesuń etykietę pod punkt, by nie dotykała kapsuły różnicy */
        const below = i === hiIdx && mainSeries[i] != null && v < mainSeries[i];
        const dy = below ? 24 : -16;
        svg += `<circle class="svg-ref-pt" cx="${x(i)}" cy="${y(v)}" r="6"/>`;
        svg += `<text class="svg-ref-lbl" x="${x(i)}" y="${y(v) + dy}" text-anchor="middle">${format.num(v, opts.dec || 0, false)}${unit}</text>`;
      });
    }

    /* Seria główna rysowana płynnie w kroku mainStep */
    svg += `<path id="uew-area-${uid}" fill="url(#uew-grad-${uid})" d=""/>`;
    svg += `<path id="uew-line-${uid}" class="svg-actual" d=""/>`;
    mainSeries.forEach((v, i) => {
      svg += `<circle class="svg-pt" id="uew-pt-${uid}-${i}" cx="${x(i)}" cy="${y(v)}" r="6"/>`;
      svg += `<text class="svg-pt-lbl" id="uew-lbl-${uid}-${i}" x="${x(i)}" y="${y(v) - 16}" text-anchor="middle">${format.num(v, opts.dec || 0, false)}${unit}</text>`;
    });
    svg += `<circle class="svg-head" id="uew-head-${uid}" r="6.5" style="opacity:0"/>`;

    /* Wyróżnienie punktu kluczowego (puls + kapsuła różnicy) na kroku hiStep */
    if (hiIdx != null && mainSeries[hiIdx] != null) {
      const yMain = y(mainSeries[hiIdx]);
      const yRef = refSeries && refSeries[hiIdx] != null ? y(refSeries[hiIdx]) : null;
      svg += `<g class="frag" data-step="${hiStep}">`;
      if (yRef != null) {
        const yTop = Math.min(yRef, yMain);
        const yBot = Math.max(yRef, yMain);
        const yMid = (yTop + yBot) / 2;
        svg += `<line class="svg-hi-line" x1="${x(hiIdx)}" x2="${x(hiIdx)}" y1="${yTop + 14}" y2="${yBot - 28}"/>`;
        svg += `<circle cx="${x(hiIdx)}" cy="${yRef}" r="11" fill="none" stroke="#FAAF0F" stroke-width="3.5"/>`;
        if (hiBadge) {
          svg += `<rect x="${x(hiIdx) - 66}" y="${yMid - 22}" width="132" height="44" rx="3" fill="#FAAF0F"/>`;
          svg += `<text x="${x(hiIdx)}" y="${yMid + 7}" text-anchor="middle" style="font:700 20px var(--f-display);fill:#192878">${hiBadge}</text>`;
        }
      }
      svg += `<circle class="svg-pulse" cx="${x(hiIdx)}" cy="${yMain}" r="9"/>`;
      svg += `<circle class="svg-now" cx="${x(hiIdx)}" cy="${yMain}" r="9.5"/>`;
      svg += `</g>`;
    }

    /* Opcjonalne adnotacje callout */
    (opts.annotations || []).forEach(a => {
      const ax = x(a.index), ay = y(a.value);
      const tx = ax + (a.dx || 30), ty = ay + (a.dy || -50);
      const anchor = (a.dx || 30) < 0 ? 'end' : 'start';
      const lines = Array.isArray(a.lines) ? a.lines : [a.lines];
      svg += `<g class="frag" data-step="${a.step || hiStep}">
        <line class="svg-note-l" x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty}"/>
        ${lines.map((t, k) => `<text class="svg-note-t" x="${tx + (anchor === 'end' ? -6 : 6)}" y="${ty + 4 + k * 18}" text-anchor="${anchor}" ${k === 0 ? 'style="font-weight:600"' : ''}>${t}</text>`).join('')}
      </g>`;
    });

    svg += `</svg>`;
    root.innerHTML = svg;

    const lineEl = document.getElementById(`uew-line-${uid}`);
    const areaEl = document.getElementById(`uew-area-${uid}`);
    const headEl = document.getElementById(`uew-head-${uid}`);
    const maxI = mainSeries.length - 1;

    const valAt = t => {
      const i = Math.floor(t);
      const f = t - i;
      if (i >= maxI) return mainSeries[maxI];
      return mainSeries[i] + (mainSeries[i + 1] - mainSeries[i]) * f;
    };

    const setT = t => {
      if (t < 0) {
        lineEl.setAttribute('d', '');
        areaEl.setAttribute('d', '');
        headEl.style.opacity = 0;
        for (let i = 0; i <= maxI; i++) {
          document.getElementById(`uew-pt-${uid}-${i}`).classList.remove('on');
          document.getElementById(`uew-lbl-${uid}-${i}`).classList.remove('on');
        }
        return;
      }
      const pts = [];
      for (let i = 0; i <= Math.min(maxI, Math.floor(t)); i++) pts.push([x(i), y(mainSeries[i])]);
      if (t < maxI && t % 1 !== 0) pts.push([x(t), y(valAt(t))]);
      const d = 'M' + pts.map(p => p.join(',')).join(' L');
      lineEl.setAttribute('d', d);
      const lastPt = pts[pts.length - 1];
      areaEl.setAttribute('d', `${d} L${lastPt[0]},${y(0)} L${x(0)},${y(0)} Z`);
      headEl.setAttribute('cx', lastPt[0]);
      headEl.setAttribute('cy', lastPt[1]);
      headEl.style.opacity = t >= maxI ? 0 : 1;
      for (let i = 0; i <= maxI; i++) {
        const show = t >= i - 0.01;
        document.getElementById(`uew-pt-${uid}-${i}`).classList.toggle('on', show);
        document.getElementById(`uew-lbl-${uid}-${i}`).classList.toggle('on', show);
      }
      if (opts.onProgress) opts.onProgress(t, valAt(Math.max(0, t)));
    };

    let busy = false;
    const ctrl = {
      enter() { busy = false; setT(-1); },
      final() { busy = false; setT(maxI); },
      onStep(k) {
        if (k === mainStep) {
          busy = true;
          tween(opts.duration || 1800, p => setT(maxI * easeIO(p)), () => { busy = false; setT(maxI); });
        } else if (k > mainStep) {
          busy = false;
          setT(maxI);
        }
      },
      finishBusy() {
        if (!busy) return false;
        clearAll();
        busy = false;
        setT(maxI);
        return true;
      },
      get busy() { return busy; }
    };

    setT(maxI);
    if (slide) {
      const list = slideControllers.get(slide) || [];
      list.push(ctrl);
      slideControllers.set(slide, list);
    }
    return ctrl;
  }

  /* ==========================================================================
     GOTOWY KOMPONENT v3: Wykres słupkowy SVG z animacją i linią celu
     ========================================================================== */
  function barChart(containerOrId, opts) {
    const root = typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
    if (!root) return null;

    const W = opts.width || 1000;
    const H = opts.height || 550;
    const L = 74, R = 36, T = 44, B = 58;
    const iw = W - L - R;
    const ih = H - T - B;
    const labels = opts.labels || [];
    const values = opts.values || [];
    const n = labels.length;
    const maxData = values.length ? Math.max(...values) : 100;
    const yMax = opts.yMax || Math.ceil((maxData * 1.15) / 10) * 10 || 100;
    const yStep = opts.yStep || Math.max(1, Math.round(yMax / 5));
    const unit = opts.unit !== undefined ? opts.unit : '';
    const dec = opts.dec || 0;
    const hiIdx = opts.highlightIndex != null ? opts.highlightIndex : null;
    const barClasses = opts.barClasses || [];

    const slot = n > 0 ? iw / n : iw;
    const barW = Math.min(82, slot * 0.56);
    const cx = i => L + slot * (i + 0.5);
    const y = v => T + ih * (1 - v / yMax);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opts.ariaLabel || 'Wykres słupkowy'}">`;
    svg += `<g class="svg-grid">`;
    for (let v = 0; v <= yMax; v += yStep) {
      svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"${v === 0 ? ' style="stroke:#62666f;stroke-width:1.6"' : ''}/>`;
    }
    svg += `</g><g class="svg-ax">`;
    for (let v = 0; v <= yMax; v += yStep) {
      svg += `<text x="${L - 14}" y="${y(v) + 5}" text-anchor="end">${v}${unit}</text>`;
    }
    labels.forEach((lab, i) => {
      svg += `<text x="${cx(i)}" y="${H - B + 28}" text-anchor="middle" class="${i === hiIdx ? 'hi' : ''}">${lab}</text>`;
    });
    svg += `</g>`;

    /* Słupki */
    values.forEach((v, i) => {
      const h = Math.max(2, y(0) - y(v));
      const cls = barClasses[i] || (i === hiIdx ? 'hi' : '');
      svg += `<rect class="svg-bar${cls ? ' ' + cls : ''}" style="--bi:${i}" x="${cx(i) - barW / 2}" y="${y(v)}" width="${barW}" height="${h}" rx="2"/>`;
      svg += `<text class="svg-bar-val" x="${cx(i)}" y="${y(v) - 10}" text-anchor="middle">${format.num(v, dec, false)}${unit}</text>`;
    });

    /* Opcjonalna pozioma linia celu / średniej */
    const tv = opts.targetValue != null ? opts.targetValue : opts.target;
    if (tv != null) {
      const ty = y(tv);
      svg += `<line class="svg-target" x1="${L}" x2="${W - R}" y1="${ty}" y2="${ty}"/>`;
      if (opts.targetLabel) {
        /* Etykieta linii celu: pierwsze wolne miejsce (luka między słupkami / brzegi), które nie zasłania słupka ani jego wartości */
        const lw = opts.targetLabel.length * 8.2 + 16;
        const clash = (x0, x1) => values.some((v, i) => {
          const bx0 = cx(i) - barW / 2 - 4, bx1 = cx(i) + barW / 2 + 4;
          return bx1 > x0 && bx0 < x1 && y(v) - 30 < ty;
        });
        const spots = [];
        for (let k = 1; k < n; k++) spots.push(L + slot * k - lw / 2);
        spots.push(L + 6, W - R - lw);
        const lx = spots.find(sx => !clash(sx, sx + lw));
        const fx = lx != null ? lx : L + slot - lw / 2;
        svg += `<rect x="${fx}" y="${ty - 30}" width="${lw}" height="24" fill="#fff" fill-opacity="0.94"/>`;
        svg += `<text class="svg-target-lbl" x="${fx + lw / 2}" y="${ty - 13}" text-anchor="middle">${opts.targetLabel}</text>`;
      }
    }

    svg += `</svg>`;
    root.innerHTML = svg;
    return { enter() {}, final() {} };
  }

  /* ==========================================================================
     INICJALIZACJA SILNIKA PREZENTACJI
     ========================================================================== */
  function init(config = {}) {
    const stage = document.getElementById('stage') || document.querySelector('.stage');
    if (!stage) return;
    const slides = [...stage.querySelectorAll('.slide')];
    if (!slides.length) return;

    const theme = config.theme || 'default'; // 'default' (uniwersalny akademicki) | 'chat' (dla projektów chatbot/AI)
    const brandLabel = config.brand || '';
    const showTyping = config.typing !== false;
    const logoSrc = config.logoSrc !== undefined ? config.logoSrc : 'assets/uew-logo.svg';
    const logoWhiteSrc = config.logoWhiteSrc !== undefined ? config.logoWhiteSrc : 'assets/uew-logo-biale.svg';
    const patternSrc = config.patternSrc !== undefined ? config.patternSrc : 'assets/uew-pattern.svg';
    const logoAlt = config.logoAlt || 'Uniwersytet Ekonomiczny we Wrocławiu';
    const fallbackTitle = config.logoFallbackTitle || 'UEW · Styl';
    const fallbackSub = config.logoFallbackSub || 'szablon HTML';
    const parts = config.parts || {};

    /* Podmiana wzoru tła, jeśli użytkownik dodał lokalny plik assets/uew-pattern.svg */
    probeImage(patternSrc, src => {
      document.documentElement.style.setProperty('--bg-pattern', `url("${src}")`);
    });

    /* Nagłówek, stopka i wskaźnik kliknięć dla każdego slajdu */
    const badgeHtml = theme === 'chat'
      ? `<div class="brand-pill"><span class="av"><svg viewBox="0 0 16 16"><path d="M8 1.5l1.6 4.2 4.4 1.3-4.4 1.3L8 12.5 6.4 8.3 2 7l4.4-1.3z" fill="#192878"/></svg></span>${brandLabel || document.title}${showTyping ? '<span class="typing"><i></i><i></i><i></i></span>' : ''}</div>`
      : (brandLabel ? `<div class="brand-tag"><i class="dot"></i>${brandLabel}</div>` : '');
    const fallbackHtml = `<span class="brandmark-fallback"><i class="mark-sq"></i><span>${fallbackTitle}<small>${fallbackSub}</small></span></span>`;

    slides.forEach((s, idx) => {
      const d = s.dataset;
      s.insertAdjacentHTML('afterbegin',
        `<div class="top">${badgeHtml}<span class="crumb">${d.crumb || ''}</span><div class="brandmark">${fallbackHtml}</div></div>`);

      if (!s.hasAttribute('data-no-footer')) {
        const cue = d.cue || config.defaultCue || '';
        const src = d.src || config.defaultSrc || '';
        if (theme === 'chat') {
          s.insertAdjacentHTML('beforeend',
            `<div class="input"><span class="cue">${cue || '→ dalej / krok · ← wstecz · N notatki · F pełny ekran'}</span><span class="src">${src}</span><span class="send">↵</span></div>`);
        } else {
          s.insertAdjacentHTML('beforeend',
            `<div class="slide-foot"><span class="cue">${cue}</span>${src ? `<span class="src">${src}</span>` : ''}<span class="pg">${idx + 1} / ${slides.length}</span></div>`);
        }
      }

      /* Kreski kliknięć, jeśli slajd ma kroki data-step */
      const maxSt = getMaxStep(s);
      if (maxSt > 0) {
        s.insertAdjacentHTML('beforeend', `<div class="clicks">${'<i></i>'.repeat(maxSt)}</div>`);
      }

      /* Dymki z animacją pisania słowo po słowie */
      s.querySelectorAll('.msg.b[data-stream]').forEach(msgEl => {
        const sc = setupStreamBubble(msgEl);
        if (sc) {
          const list = slideControllers.get(s) || [];
          list.push(sc);
          slideControllers.set(s, list);
        }
      });
    });

    /* Podmiana logo, jeśli użytkownik włożył lokalne pliki assets/uew-logo*.svg (zero animacji na znaku!) */
    probeImage(logoSrc, src => {
      stage.querySelectorAll('.slide:not(.dark):not(.section) .brandmark').forEach(el => {
        el.innerHTML = `<img src="${src}" alt="${logoAlt}">`;
      });
    });
    probeImage(logoWhiteSrc, src => {
      stage.querySelectorAll('.slide.dark .brandmark, .slide.section .brandmark').forEach(el => {
        el.innerHTML = `<img src="${src}" alt="${logoAlt}">`;
      });
    });

    /* Słowo po słowie na h2[data-words] */
    stage.querySelectorAll('h2[data-words]').forEach(h => {
      let i = 0;
      const walk = node => {
        [...node.childNodes].forEach(c => {
          if (c.nodeType === 3) {
            const frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(w => {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.append(w); return; }
              const span = document.createElement('span');
              span.className = 'w';
              span.style.setProperty('--wi', i++);
              span.textContent = w;
              frag.append(span);
            });
            c.replaceWith(frag);
          } else {
            walk(c);
          }
        });
      };
      walk(h);
    });

    /* Elementy interfejsu prezentacji (+ spis slajdów G i pasek przycisków dla wykładowcy) */
    stage.insertAdjacentHTML('beforeend',
      `<div class="wipe" id="uew-wipe"><div class="wipe-label" id="uew-wipe-label"><span class="no"></span><span class="tt"></span></div></div>`);
    const ovItems = slides.map((s, i) => {
      const t = s.dataset.title || `Slajd ${i + 1}`;
      const c = s.dataset.crumb || '';
      return `<button class="ov-item" type="button" data-go="${i}"><span class="ov-n">Slajd ${i + 1} / ${slides.length}</span><span class="ov-t">${t}</span>${c ? `<span class="ov-c">${c}</span>` : ''}</button>`;
    }).join('');
    document.body.insertAdjacentHTML('beforeend',
      `<div class="progress" id="uew-progress"></div>
       <div class="counter" id="uew-counter"></div>
       <div class="hint" id="uew-hint">→ dalej / krok · ← wstecz · G spis · N notatki · P prezenter · F pełny ekran · R powtórz</div>
       <div class="dock" id="uew-dock" aria-label="Sterowanie prezentacją">
         <button type="button" data-act="back" title="Poprzedni slajd (←)">←</button>
         <button type="button" data-act="next" title="Następny krok / slajd (→)">→</button>
         <button type="button" data-act="overview" title="Spis wszystkich slajdów (G)">Spis</button>
         <button type="button" data-act="notes" title="Notatki mówcy na ekranie (N)">Notatki</button>
         <button type="button" data-act="presenter" title="Okno prezentera na drugi ekran (P)">Prezenter</button>
         <button type="button" data-act="print" title="Eksport do PDF (Cmd/Ctrl + P)">PDF</button>
         <button type="button" data-act="fs" title="Pełny ekran (F)">Pełny ekran</button>
       </div>
       <div class="overview" id="uew-overview" role="dialog" aria-label="Spis slajdów">
         <div class="ov-head"><h3>Spis slajdów (${slides.length})</h3><button type="button" id="uew-ov-close">Zamknij (Esc)</button></div>
         <div class="ov-grid">${ovItems}</div>
       </div>
       <div class="notes" id="uew-notes"></div>`);

    const wipe = document.getElementById('uew-wipe');
    const wl = document.getElementById('uew-wipe-label');
    const prog = document.getElementById('uew-progress');
    const cnt = document.getElementById('uew-counter');
    const hint = document.getElementById('uew-hint');
    const notes = document.getElementById('uew-notes');
    const overview = document.getElementById('uew-overview');
    const dock = document.getElementById('uew-dock');

    /* Skalowanie 1600×900 */
    const fit = () => stage.style.setProperty('--scale', Math.min(innerWidth / 1600, innerHeight / 900));
    addEventListener('resize', fit);
    fit();

    /* Liczniki [data-cu] */
    const cuFinal = s => s.querySelectorAll('[data-cu]').forEach(e => {
      const dec = +(e.dataset.dec || 0);
      const sep = e.dataset.sep !== 'false';
      e.textContent = format.num(+e.dataset.cu, dec, sep) + (e.dataset.suffix || '');
    });
    const cuEnter = (s, onlyStep = null) => s.querySelectorAll('[data-cu]').forEach(e => {
      const frag = e.closest('.frag[data-step]');
      if (onlyStep === null && frag) return;
      if (onlyStep !== null && (!frag || +frag.dataset.step !== onlyStep)) return;
      const to = +e.dataset.cu;
      const dec = +(e.dataset.dec || 0);
      const suf = e.dataset.suffix || '';
      const sep = e.dataset.sep !== 'false';
      e.textContent = format.num(0, dec, sep) + suf;
      const delay = onlyStep !== null ? 120 : (s.classList.contains('soft') ? 650 : 1250);
      later(() => countUp(e, to, dec, 1000, 0, suf), delay);
    });

    function getMaxStep(s) {
      const steps = [...s.querySelectorAll('.frag[data-step]')].map(e => +e.dataset.step || 0);
      return steps.length ? Math.max(...steps) : 0;
    }

    let cur = -1;
    let curStep = 0;
    let moving = false;

    const applyStep = (s, k, animate = true) => {
      curStep = k;
      s.dataset.krok = k;
      s.querySelectorAll('.frag[data-step]').forEach(f => f.classList.toggle('on', +f.dataset.step <= k));
      s.querySelectorAll('.clicks i').forEach((c, i) => c.classList.toggle('on', i < k));
      const ctrls = slideControllers.get(s) || [];
      if (animate && k > 0) {
        ctrls.forEach(c => c.onStep && c.onStep(k));
        cuEnter(s, k);
      }
      syncPresenter();
    };

    const activate = (n, dir, soft) => {
      const s = slides[n];
      s.classList.remove('enter');
      s.classList.toggle('soft', !!soft);
      void s.offsetWidth;
      s.classList.add('active', 'enter');

      const ctrls = slideControllers.get(s) || [];
      const maxSt = getMaxStep(s);
      if (dir < 0) {
        ctrls.forEach(c => c.final && c.final());
        applyStep(s, maxSt, false);
        cuFinal(s);
      } else {
        ctrls.forEach(c => c.enter && c.enter());
        applyStep(s, 0, false);
        cuEnter(s, null);
      }

      const spk = s.querySelector('aside.speaker');
      notes.innerHTML = `<b>${n + 1}. ${s.dataset.title || ''}</b>${spk ? '<br>' + spk.innerHTML : ''}`;
      notes.scrollTop = 0;
      prog.style.width = `${((n + 1) / slides.length) * 100}%`;
      cnt.textContent = `${n + 1} / ${slides.length}`;
      overview.querySelectorAll('.ov-item').forEach((b, i) => b.classList.toggle('cur', i === n));
      try { history.replaceState(null, '', '#' + (n + 1)); } catch (_) {}
      syncPresenter();
    };

    const go = (n, dir = 1) => {
      n = Math.max(0, Math.min(slides.length - 1, n));
      if (n === cur || moving) return;
      clearAll();
      const prev = slides[cur];
      const first = cur < 0;
      cur = n;

      if (first || RM) {
        if (prev) prev.classList.remove('active', 'enter');
        activate(n, dir, false);
        return;
      }

      moving = true;
      const samePart = prev.dataset.part === slides[n].dataset.part;
      if (samePart) {
        prev.animate(
          [{ opacity: 1, transform: 'none', filter: 'none' }, { opacity: 0, transform: `translateX(${-dir * 28}px) scale(1.015)`, filter: 'blur(3px)' }],
          { duration: 280, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }
        );
        setTimeout(() => {
          prev.getAnimations().forEach(a => a.cancel());
          prev.classList.remove('active', 'enter');
          activate(n, dir, true);
        }, 280);
        setTimeout(() => { moving = false; }, 380);
        return;
      }

      const P = parts[slides[n].dataset.part] || ['', slides[n].dataset.title || ''];
      wl.querySelector('.no').textContent = P[0];
      wl.querySelector('.tt').textContent = P[1];
      const X0 = dir > 0 ? -2800 : 1900;
      const X2 = dir > 0 ? 1900 : -2800;
      const XC = -400;
      const sk = ' skewX(-14deg)';
      wipe.animate(
        [
          { transform: `translateX(${X0}px)${sk}`, offset: 0 },
          { transform: `translateX(${XC}px)${sk}`, offset: 0.42, easing: 'linear' },
          { transform: `translateX(${XC + dir * 60}px)${sk}`, offset: 0.6 },
          { transform: `translateX(${X2}px)${sk}`, offset: 1 }
        ],
        { duration: 1200, easing: 'cubic-bezier(.7,0,.3,1)' }
      );
      wl.animate(
        [
          { opacity: 0, transform: 'translate(-50%,-40%) skewX(14deg)' },
          { opacity: 0, offset: 0.3 },
          { opacity: 1, transform: 'translate(-50%,-50%) skewX(14deg)', offset: 0.45 },
          { opacity: 1, offset: 0.58 },
          { opacity: 0, transform: 'translate(-50%,-60%) skewX(14deg)', offset: 0.72 },
          { opacity: 0 }
        ],
        { duration: 1200 }
      );
      prev.animate(
        [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.05)', filter: 'blur(5px)' }],
        { duration: 500, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }
      );
      setTimeout(() => {
        prev.getAnimations().forEach(a => a.cancel());
        prev.classList.remove('active', 'enter');
        activate(n, dir, false);
      }, 520);
      setTimeout(() => { moving = false; }, 1200);
    };

    const next = () => {
      if (moving) return;
      const s = slides[cur];
      const ctrls = slideControllers.get(s) || [];
      if (ctrls.some(c => c.busy && c.finishBusy && c.finishBusy())) return;
      const maxSt = getMaxStep(s);
      if (curStep < maxSt) {
        applyStep(s, curStep + 1, true);
        return;
      }
      go(cur + 1, 1);
    };
    const back = () => { if (!moving) go(cur - 1, -1); };

    const hideHint = () => hint.classList.add('off');
    setTimeout(hideHint, 6000);

    const toggleFullscreen = () => {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (p && p.catch) p.catch(() => {});
    };
    const toggleOverview = force => {
      const open = force !== undefined ? force : !overview.classList.contains('open');
      overview.classList.toggle('open', open);
    };

    /* Okno prezentera na drugi ekran (P) — działa także z file:// bez serwera */
    let presenterWin = null;
    function syncPresenter() {
      if (!presenterWin || presenterWin.closed || cur < 0) return;
      try {
        const d = presenterWin.document;
        const s = slides[cur];
        const nextS = slides[cur + 1];
        const maxSt = getMaxStep(s);
        const spk = s.querySelector('aside.speaker');
        const el = id => d.getElementById(id);
        if (!el('p-title')) return;
        el('p-pos').textContent = `Slajd ${cur + 1} / ${slides.length}` + (maxSt ? ` · krok ${curStep}/${maxSt}` : '');
        el('p-title').textContent = s.dataset.title || `Slajd ${cur + 1}`;
        el('p-crumb').textContent = s.dataset.crumb || '';
        el('p-notes').innerHTML = spk ? spk.innerHTML : '<p style="opacity:.6">Brak notatek mówcy na tym slajdzie.</p>';
        el('p-next').innerHTML = nextS
          ? `<b>${cur + 2}. ${nextS.dataset.title || 'Następny slajd'}</b><span>${nextS.dataset.crumb || ''}</span>`
          : '<b>Koniec prezentacji</b><span>Ostatni slajd</span>';
      } catch (_) {}
    }

    function openPresenter() {
      try {
        if (presenterWin && !presenterWin.closed) { presenterWin.focus(); syncPresenter(); return; }
        const w = window.open('', 'uew-presenter', 'width=980,height=680');
        if (!w) return;
        presenterWin = w;
        global.__uewPresenterCmd = cmd => {
          if (cmd === 'next') next();
          else if (cmd === 'back') back();
          else if (cmd === 'reset') { clearAll(); activate(cur, 1, false); }
        };
        w.document.open();
        w.document.write(`<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>Prezenter · ${document.title}</title><style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Poppins","Helvetica Neue",Arial,sans-serif;background:#0d1440;color:#fff;height:100vh;display:grid;grid-template-rows:auto 1fr auto;gap:16px;padding:20px 24px;font-variant-numeric:tabular-nums}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px;border-bottom:1px solid rgba(255,255,255,.15);padding-bottom:14px}
.pos{font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#FAAF0F}
h1{font-size:24px;font-weight:700;margin-top:4px}
.crumb{font-size:13px;color:rgba(255,255,255,.68);margin-top:2px}
.timer{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);padding:10px 14px;border-radius:12px}
.clock{font-size:28px;font-weight:700;min-width:86px;text-align:center}
.now{font-size:12px;color:rgba(255,255,255,.65);margin-right:6px}
.mid{display:grid;grid-template-columns:1.55fr .85fr;gap:18px;min-height:0}
.card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:18px 20px;overflow:auto}
.card h2{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#FAAF0F;margin-bottom:10px}
#p-notes{font-size:18px;line-height:1.55;color:#f3f5fc}
#p-notes p{margin-top:8px}
#p-notes b{color:#FAAF0F}
#p-next b{display:block;font-size:18px;margin-bottom:6px}
#p-next span{font-size:13px;color:rgba(255,255,255,.7)}
.bar{display:flex;justify-content:space-between;align-items:center;gap:12px}
.btns{display:flex;gap:8px}
button{font:600 13px/1 inherit;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:10px 14px;cursor:pointer}
button:hover{background:rgba(255,255,255,.22)}
button.pri{background:#FAAF0F;color:#192878;border-color:#FAAF0F;font-weight:700}
</style></head><body>
<div class="top">
  <div><div class="pos" id="p-pos"></div><h1 id="p-title"></h1><div class="crumb" id="p-crumb"></div></div>
  <div class="timer"><span class="now" id="p-now"></span><span class="clock" id="p-clock">00:00</span><button id="t-toggle">Pauza</button><button id="t-reset">Reset</button></div>
</div>
<div class="mid">
  <div class="card"><h2>Notatki mówcy</h2><div id="p-notes"></div></div>
  <div class="card"><h2>Następny slajd</h2><div id="p-next"></div></div>
</div>
<div class="bar">
  <div style="font-size:12px;color:rgba(255,255,255,.6)">Skróty działają też w tym oknie: → / Spacja dalej · ← wstecz · R powtórz</div>
  <div class="btns"><button id="b-back">← Wstecz</button><button id="b-reset">Powtórz (R)</button><button class="pri" id="b-next">Dalej / krok →</button></div>
</div>
<script>
let sec=0,run=true;
const pad=n=>String(n).padStart(2,'0');
const tick=()=>{if(run)sec++;document.getElementById('p-clock').textContent=pad(Math.floor(sec/60))+':'+pad(sec%60);const d=new Date();document.getElementById('p-now').textContent=pad(d.getHours())+':'+pad(d.getMinutes());};
tick();setInterval(tick,1000);
document.getElementById('t-toggle').onclick=e=>{run=!run;e.target.textContent=run?'Pauza':'Start';};
document.getElementById('t-reset').onclick=()=>{sec=0;document.getElementById('p-clock').textContent='00:00';};
const cmd=c=>{try{window.opener&&window.opener.__uewPresenterCmd&&window.opener.__uewPresenterCmd(c);}catch(_){}};
document.getElementById('b-next').onclick=()=>cmd('next');
document.getElementById('b-back').onclick=()=>cmd('back');
document.getElementById('b-reset').onclick=()=>cmd('reset');
addEventListener('keydown',e=>{
  if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();cmd('next');}
  else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();cmd('back');}
  else if(e.key.toLowerCase()==='r'){e.preventDefault();cmd('reset');}
});
<\/script></body></html>`);
        w.document.close();
        syncPresenter();
      } catch (_) {}
    }

    dock.addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'back') back();
      else if (act === 'next') next();
      else if (act === 'overview') toggleOverview();
      else if (act === 'notes') notes.classList.toggle('show');
      else if (act === 'presenter') openPresenter();
      else if (act === 'print') window.print();
      else if (act === 'fs') toggleFullscreen();
    });
    document.getElementById('uew-ov-close').addEventListener('click', () => toggleOverview(false));
    overview.addEventListener('click', e => {
      const btn = e.target.closest('.ov-item[data-go]');
      if (btn) {
        const target = +btn.dataset.go;
        toggleOverview(false);
        go(target, target >= cur ? 1 : -1);
      } else if (e.target === overview) {
        toggleOverview(false);
      }
    });

    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      hideHint();
      if (e.key === 'Escape' && overview.classList.contains('open')) { e.preventDefault(); toggleOverview(false); return; }
      if (e.key.toLowerCase() === 'g') { e.preventDefault(); toggleOverview(); return; }
      if (overview.classList.contains('open')) return;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); back(); }
      else if (e.key === 'Home') { e.preventDefault(); go(0, -1); }
      else if (e.key === 'End') { e.preventDefault(); go(slides.length - 1, 1); }
      else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        clearAll();
        activate(cur, 1, false);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        notes.classList.toggle('show');
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        openPresenter();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    });

    /* Obsługa dotyku (swipe lewo/prawo na iPadzie i tabletach) */
    let touchStart = null;
    let lastTouchNav = 0;
    addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || e.target.closest('.notes, .dock, .overview')) return;
      const t = e.touches[0];
      touchStart = { x: t.clientX, y: t.clientY, time: Date.now() };
    }, { passive: true });
    addEventListener('touchend', e => {
      if (!touchStart || !e.changedTouches.length) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x;
      const dy = t.clientY - touchStart.y;
      const dt = Date.now() - touchStart.time;
      touchStart = null;
      if (dt < 700 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        lastTouchNav = Date.now();
        hideHint();
        dx < 0 ? next() : back();
      }
    }, { passive: true });

    addEventListener('click', e => {
      if (Date.now() - lastTouchNav < 350) return;
      if (e.target.closest('.notes, .dock, .overview, a, button')) return;
      e.clientX > innerWidth * 0.3 ? next() : back();
    });

    addEventListener('hashchange', () => {
      const n = (parseInt(location.hash.slice(1), 10) || 1) - 1;
      if (n !== cur) go(n, n > cur ? 1 : -1);
    });

    addEventListener('beforeprint', () => {
      clearAll();
      slides.forEach(s => {
        (slideControllers.get(s) || []).forEach(c => c.final && c.final());
        applyStep(s, getMaxStep(s), false);
        cuFinal(s);
      });
    });

    addEventListener('afterprint', () => {
      if (cur >= 0) applyStep(slides[cur], curStep, false);
      fit();
    });

    const startIdx = (parseInt(location.hash.slice(1), 10) || 1) - 1;
    go(startIdx, 1);
  }

  global.UEWSlides = { init, lineChart, barChart, format, countUp, tween, later };
})(window);
