/* =========================================================
   Isis Velvet Sex Boutique · «El telón de terciopelo»
   Todo el JS es mejora progresiva: sin él la página se ve completa.
   ========================================================= */

// Único lugar donde vive el número de WhatsApp (formato internacional sin +). Vacío = se ocultan los CTA de WhatsApp.
const WHATSAPP_NUMBER = "525652882889";

(function () {
  'use strict';

  var root = document.documentElement;
  var rm = root.classList.contains('rm');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var isDesktop = function () { return window.innerWidth >= 900; };
  var fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var hasAnime = !!window.anime;

  /* ---------- WhatsApp ---------- */
  function waUrl(msg) { return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg); }
  function initWhatsApp() {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); var fb = $('#formBtn'); if (fb) fb.hidden = true; return; }
    $$('[data-wa]').forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Cargador: Abriendo el telón ---------- */
  var loaded = false;
  var heroChars = [];
  function finishLoader() {
    if (loaded) return;
    loaded = true;
    var l = $('#loader');
    if (l) l.hidden = true;
    root.classList.remove('is-loading');
    root.classList.add('is-loaded');
    heroIn();
  }
  function runLoader() {
    var l = $('#loader');
    if (!l) { finishLoader(); return; }
    var num = $('#ldNum');
    var T = rm ? 400 : 1500;
    var t0 = performance.now();
    (function step(now) {
      var p = clamp((now - t0) / T, 0, 1);
      if (num) num.textContent = Math.round(p * 100);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
    setTimeout(function () { l.classList.add('fade'); }, rm ? 250 : 1600);
    setTimeout(function () { l.classList.add('open'); }, rm ? 300 : 1700);
    setTimeout(finishLoader, rm ? 500 : 2300);
  }

  /* ---------- Hero: letras del h1 ---------- */
  function splitHero() {
    var h1 = $('#h1');
    if (!h1) return;
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    var i = 0;
    $$('.ln', h1).forEach(function (ln) {
      Array.prototype.slice.call(ln.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var wd = document.createElement('span');
            wd.className = 'wd';
            wd.setAttribute('aria-hidden', 'true');
            Array.from(part).forEach(function (c) {
              var s = document.createElement('span');
              s.className = 'ch';
              s.style.setProperty('--i', i++);
              s.textContent = c;
              wd.appendChild(s);
              heroChars.push(s);
            });
            frag.appendChild(wd);
          });
          ln.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          var w = document.createElement('span');
          w.className = 'wd nc';
          w.setAttribute('aria-hidden', 'true');
          node.classList.add('ch');
          node.style.setProperty('--i', i++);
          ln.replaceChild(w, node);
          w.appendChild(node);
          heroChars.push(node);
        }
      });
    });
    if (hasAnime && !rm) {
      root.classList.add('anime');
      heroChars.forEach(function (c) { c.style.opacity = '0'; c.style.transform = 'translateY(110%) rotate(8deg)'; });
      $$('.orbit').forEach(function (o) { o.style.opacity = '0'; });
    }
  }
  function heroIn() {
    if (hasAnime && !rm && heroChars.length) {
      try {
        window.anime({ targets: heroChars, translateY: ['110%', '0%'], rotate: [8, 0], opacity: [0, 1], easing: 'easeOutExpo', duration: 1100, delay: window.anime.stagger(28) });
        window.anime({ targets: '.orbit', opacity: [0, 1], easing: 'easeOutQuad', duration: 900, delay: window.anime.stagger(160, { start: 900 }) });
      } catch (e) { /* respaldo abajo */ }
      // respaldo: si anime falla, las reglas CSS ya muestran todo
      setTimeout(function () {
        heroChars.forEach(function (c) { c.style.opacity = ''; c.style.transform = ''; });
        $$('.orbit').forEach(function (o) { o.style.opacity = ''; });
      }, 4200);
    }
  }

  /* ---------- Revelado (IntersectionObserver + respaldo por geometría) ---------- */
  var revealEls = [];
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-to')) || 0;
    var pre = el.getAttribute('data-prefix') || '';
    var suf = el.getAttribute('data-suffix') || '';
    if (rm) return;
    var t0 = performance.now();
    (function f(now) {
      var p = clamp((now - t0) / 1700, 0, 1);
      el.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  function show(e) {
    if (e.classList.contains('is-in')) return;
    e.classList.add('is-in');
    $$('.count', e).forEach(countUp);
  }
  function sweep() {
    var lim = window.innerHeight * 0.95;
    revealEls.forEach(function (e) {
      if (e.classList.contains('is-in')) return;
      if (e.getBoundingClientRect().top < lim) show(e);
    });
  }
  function initReveal() {
    revealEls = $$('[data-reveal]');
    revealEls.forEach(function (e) {
      var d = e.getAttribute('data-delay');
      if (d) e.style.setProperty('--d', d + 's');
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
      revealEls.forEach(function (e) { io.observe(e); });
    } else {
      revealEls.forEach(show);
    }
    setTimeout(sweep, 2000);
    window.addEventListener('load', sweep);
  }

  /* ---------- Escenas pinned y efectos ligados al scroll ---------- */
  var catalog = { sec: null, track: null, cards: [], max: 0, pinned: false, last: -1 };
  var words = [], mfLast = -1, tlLast = -1, shipLast = -1;
  var steps = [], stepsEl = null, chatMsgs = [], typingEl = null, stepTimers = [], curStep = 0, phoneVisible = false, autoN = 1;
  var wmLetters = [], wmVel = 0, wmT = 0, wmRun = false;
  var lastY = window.scrollY, headerHidden = false;

  function pinProgress(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }

  function splitWords() {
    var t = $('#mfText');
    if (!t) return;
    (function walk(node, key) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'w' + (key ? ' key' : '');
            s.textContent = part;
            frag.appendChild(s);
            words.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n, n.classList.contains('key'));
        }
      });
    })(t, false);
  }

  function updateManifest(p) {
    var n = words.length;
    var on = Math.min(n, Math.floor(p * n * 1.1));
    if (on === mfLast) return;
    mfLast = on;
    words.forEach(function (w, i) { w.classList.toggle('on', i < on); });
    var cta = $('.mf-cta');
    if (cta) cta.classList.toggle('show', on >= n);
  }

  function updateTelon(p, sec) {
    var win = $('#tlWin');
    if (!win) return;
    var e = ease(clamp(p / 0.55, 0, 1));
    var small = window.innerWidth < 900;
    win.style.setProperty('--w', lerp(small ? 80 : 62, 100, e).toFixed(2) + 'vw');
    win.style.setProperty('--h', lerp(small ? 56 : 52, 100, e).toFixed(2) + 'vh');
    win.style.setProperty('--r', lerp(32, 0, e).toFixed(1) + 'px');
    win.style.setProperty('--ls', lerp(1, 1.3, p).toFixed(3));
    var idx = p >= .65 ? 2 : p >= .5 ? 1 : p >= .35 ? 0 : -1;
    var cta = p > .85;
    var key = idx * 10 + (cta ? 1 : 0);
    if (key === tlLast) return;
    tlLast = key;
    $$('.tl-phrases .ph', win).forEach(function (ph, i) { ph.classList.toggle('on', i === idx); });
    var c = $('.tl-cta', win);
    if (c) c.classList.toggle('show', cta);
  }

  function updateShip(p) {
    var cube = $('#cube');
    if (!cube) return;
    var ry = p * 540;
    var rx = -18 + Math.sin(p * Math.PI) * 22;
    cube.style.setProperty('--ry', ry.toFixed(1) + 'deg');
    cube.style.setProperty('--rx', rx.toFixed(1) + 'deg');
    cube.classList.toggle('peeled', p > 0.34);
    var idx = p < .33 ? 0 : p < .66 ? 1 : 2;
    if (idx !== shipLast) {
      shipLast = idx;
      $$('.ship-msg').forEach(function (m, i) { m.classList.toggle('on', i === idx); });
    }
  }

  /* Catálogo: scroll horizontal pinned en escritorio, carrusel nativo en móvil */
  function setupCatalog() {
    var c = catalog;
    if (!c.sec) return;
    var want = isDesktop() && !rm;
    if (!want) {
      c.pinned = false;
      c.sec.classList.remove('cat-pinned');
      c.sec.style.height = '';
      c.sec.style.removeProperty('--max');
      c.sec.style.removeProperty('--p');
      c.cards.forEach(function (card) { card.style.removeProperty('--par'); });
      return;
    }
    var cs = getComputedStyle(c.track);
    var gap = parseFloat(cs.columnGap) || 16;
    var total = c.cards.reduce(function (s, el) { return s + el.offsetWidth; }, 0) + gap * (c.cards.length - 1);
    var padL = Math.max(20, (window.innerWidth - 1200) / 2);
    var max = Math.max(0, total + padL * 2 - window.innerWidth);
    c.max = max;
    c.sec.classList.add('cat-pinned');
    c.sec.style.setProperty('--max', max + 'px');
    c.sec.style.height = (max + window.innerHeight) + 'px';
    c.pinned = true;
  }
  function updateCatalog() {
    var c = catalog;
    if (!c.pinned) return;
    var p = pinProgress(c.sec);
    c.sec.style.setProperty('--p', p.toFixed(4));
    var vw = window.innerWidth;
    c.cards.forEach(function (card) {
      var r = card.getBoundingClientRect();
      var d = clamp((r.left + r.width / 2 - vw / 2) / vw, -1, 1);
      card.style.setProperty('--par', (-d * 28).toFixed(1) + 'px');
    });
    var idx = Math.round(p * (c.cards.length - 1));
    if (idx !== c.last) {
      c.last = idx;
      var now = $('#catNow');
      if (now) now.textContent = '0' + (idx + 1);
    }
  }
  function initCatalog() {
    catalog.sec = $('#catalogo');
    catalog.track = $('#catTrack');
    if (!catalog.sec || !catalog.track) return;
    catalog.cards = $$('.cat-card', catalog.track);
    var dotsWrap = $('#catDots');
    if (dotsWrap) {
      catalog.cards.forEach(function () { dotsWrap.appendChild(document.createElement('i')); });
      var dots = $$('i', dotsWrap);
      var upd = function () {
        var first = catalog.cards[0];
        var step = first.offsetWidth + 16;
        var i = clamp(Math.round(catalog.track.scrollLeft / step), 0, dots.length - 1);
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      };
      catalog.track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
      upd();
    }
    // Teclado: al enfocar un botón de una tarjeta fuera de pantalla, mover el scroll de la página
    catalog.track.addEventListener('focusin', function (e) {
      if (!catalog.pinned) return;
      var card = e.target.closest('.cat-card');
      if (!card) return;
      var idx = catalog.cards.indexOf(card);
      var p = catalog.cards.length > 1 ? idx / (catalog.cards.length - 1) : 0;
      var top = catalog.sec.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + p * catalog.max, behavior: 'auto' });
    });
    setupCatalog();
  }

  /* Dinámica de compra: chat del teléfono */
  function showStep(n) {
    if (!chatMsgs.length) return;
    stepTimers.forEach(clearTimeout);
    stepTimers = [];
    curStep = n;
    if (typingEl) typingEl.classList.remove('show');
    if (rm) { chatMsgs.forEach(function (m) { m.classList.add('show'); }); return; }
    var cur = [];
    chatMsgs.forEach(function (m) {
      var s = parseInt(m.getAttribute('data-step'), 10);
      if (s < n) { m.style.animation = 'none'; m.classList.add('show'); }
      else if (s > n) { m.classList.remove('show'); }
      else { m.classList.remove('show'); m.style.animation = ''; cur.push(m); }
    });
    var t = 0;
    cur.forEach(function (m) {
      var inbound = m.classList.contains('in');
      if (inbound) {
        stepTimers.push(setTimeout(function () { typingEl.classList.add('show'); }, t));
        t += 950;
        stepTimers.push(setTimeout(function () { typingEl.classList.remove('show'); m.classList.add('show'); }, t));
        t += 250;
      } else {
        t += 300;
        stepTimers.push(setTimeout(function () { m.classList.add('show'); }, t));
        t += 250;
      }
    });
  }
  function updateSteps() {
    if (!steps.length) return;
    var mid = window.innerHeight * 0.5;
    var active = 1;
    steps.forEach(function (s, i) { if (s.getBoundingClientRect().top <= mid) active = i + 1; });
    steps.forEach(function (s, i) {
      s.classList.toggle('active', i + 1 === active);
      s.classList.toggle('done', i + 1 < active);
    });
    var r = stepsEl.getBoundingClientRect();
    stepsEl.style.setProperty('--lp', clamp((mid - r.top) / r.height, 0, 1).toFixed(3));
    if (isDesktop() && active !== curStep) showStep(active);
  }
  function initSteps() {
    stepsEl = $('#steps');
    if (!stepsEl) return;
    steps = $$('.step', stepsEl);
    var chat = $('#chat');
    chatMsgs = $$('.msg', chat);
    typingEl = $('#typing');
    showStep(1);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { phoneVisible = en[0].isIntersecting; }, { threshold: .25 }).observe($('#phone'));
    } else { phoneVisible = true; }
    setInterval(function () {
      if (isDesktop() || !phoneVisible || rm) return;
      autoN = autoN % 5 + 1;
      showStep(autoN);
    }, 2600);
    var col = $('.phone-col');
    var phone = $('#phone');
    if (col && phone && fine && !rm) {
      col.addEventListener('pointermove', function (e) {
        var r = phone.getBoundingClientRect();
        var x = clamp((e.clientX - r.left) / r.width, -.5, 1.5), y = clamp((e.clientY - r.top) / r.height, -.5, 1.5);
        phone.style.setProperty('--pry', (-8 + (x - .5) * 14).toFixed(1) + 'deg');
        phone.style.setProperty('--prx', (4 - (y - .5) * 10).toFixed(1) + 'deg');
      });
      col.addEventListener('pointerleave', function () { phone.style.removeProperty('--pry'); phone.style.removeProperty('--prx'); });
    }
  }

  function wmLoop() {
    wmVel *= .92;
    wmT += .18;
    var amp = Math.min(wmVel, 60) * .35;
    wmLetters.forEach(function (b, i) { b.style.setProperty('--wy', (Math.sin(wmT + i * .7) * amp).toFixed(1) + 'px'); });
    if (wmVel > .3) requestAnimationFrame(wmLoop);
    else { wmRun = false; wmLetters.forEach(function (b) { b.style.setProperty('--wy', '0px'); }); }
  }

  function frame() {
    ticking = false;
    var y = window.scrollY;
    var dy = y - lastY;
    lastY = y;
    var H = document.documentElement.scrollHeight - window.innerHeight;
    var sp = H > 0 ? clamp(y / H, 0, 1) : 0;
    root.style.setProperty('--sp', sp.toFixed(4));
    var ring = $('#toRing');
    if (ring) ring.style.strokeDashoffset = (1 - sp).toFixed(4);

    // Encabezado: se oculta al bajar y reaparece al subir
    var hdr = $('#hdr');
    if (hdr && !root.classList.contains('menu-open')) {
      if (y > 140 && dy > 4 && !headerHidden && !hdr.contains(document.activeElement)) { hdr.classList.add('hide'); headerHidden = true; }
      else if ((dy < -4 || y <= 140) && headerHidden) { hdr.classList.remove('hide'); headerHidden = false; }
    }

    if (!rm) {
      $$('[data-pin]').forEach(function (sec) {
        if (sec.getAttribute('data-pin') === 'cat') return;
        var p = pinProgress(sec);
        sec.style.setProperty('--p', p.toFixed(4));
        if (sec.id === 'manifiesto') updateManifest(p);
        else if (sec.id === 'telon') updateTelon(p, sec);
        else if (sec.id === 'shipPin') updateShip(p);
      });
      updateCatalog();

      var stack = $('#stack');
      if (stack) {
        var r = stack.getBoundingClientRect();
        var cp = clamp((window.innerHeight - r.top) / (window.innerHeight * 0.75), 0, 1);
        $('#stMain').style.setProperty('--cp', cp.toFixed(3));
      }
      var g1 = $('.g-venus'), g2 = $('.g-mars'), mf = $('#manifiesto');
      if (mf && g1 && g2) {
        var pr = mf.getBoundingClientRect();
        var k = clamp(-pr.top / Math.max(1, pr.height), -0.2, 1.2);
        g1.style.transform = 'translate3d(0,' + (k * 90).toFixed(1) + 'px,0)';
        g2.style.transform = 'translate3d(0,' + (-k * 90).toFixed(1) + 'px,0)';
      }
    }

    updateSteps();

    // Wordmark del pie: parallax + onda según velocidad
    var wm = $('#wordmark');
    if (wm && !rm) {
      var wr = wm.getBoundingClientRect();
      if (wr.top < window.innerHeight && wr.bottom > 0) {
        wm.style.transform = 'translate3d(0,' + ((wr.top - window.innerHeight) * 0.05).toFixed(1) + 'px,0)';
        wmVel = Math.max(wmVel, Math.abs(dy));
        if (!wmRun && wmVel > .5) { wmRun = true; requestAnimationFrame(wmLoop); }
      }
    }
    sweep();
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  /* ---------- Partículas del hero (♀ ♂ ♥ ✦) ---------- */
  function initParticles() {
    var c = $('#particles');
    if (!c || !c.getContext) return;
    var ctx = c.getContext('2d');
    var glyphs = ['♀', '♂', '♥', '✦'];
    var W = 0, H = 0, dpr = 1, ps = [], visible = true, running = false, t = 0;
    var mouse = { x: -999, y: -999 };
    function spawn(init) {
      return {
        x: Math.random() * W, y: init ? Math.random() * H : H + 40,
        s: 14 + Math.random() * 26, a: .12 + Math.random() * .38, g: glyphs[(Math.random() * glyphs.length) | 0],
        v: .15 + Math.random() * .45, ph: Math.random() * 6.28, amp: 10 + Math.random() * 24, rot: (Math.random() - .5) * .6, ox: 0, oy: 0
      };
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = c.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = Math.max(1, W * dpr); c.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 700 ? 26 : 56;
      ps = []; for (var i = 0; i < n; i++) ps.push(spawn(true));
    }
    function draw(move) {
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ps.forEach(function (p, i) {
        if (move) {
          p.y -= p.v;
          var bx = p.x + Math.sin(t * .6 + p.ph) * p.amp + p.ox;
          var by = p.y + p.oy;
          var dx = bx - mouse.x, dy = by - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120 && d > 0) { var f = (120 - d) / 120; p.ox += dx / d * f * 3; p.oy += dy / d * f * 3; }
          p.ox *= .95; p.oy *= .95;
          if (p.y < -50) ps[i] = spawn(false);
        }
        var x = p.x + Math.sin(t * .6 + p.ph) * p.amp + p.ox;
        var y = p.y + p.oy;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * .4 + p.ph) * p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = (p.g === '✦') ? '#F7D7B5' : (p.g === '♥' ? '#FFB3CF' : '#ffffff');
        ctx.font = p.s + 'px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",sans-serif';
        ctx.fillText(p.g, 0, 0);
        ctx.restore();
      });
    }
    function loop() {
      if (!visible || document.hidden) { running = false; return; }
      t += .016;
      draw(true);
      requestAnimationFrame(loop);
    }
    function start() { if (!running && !rm) { running = true; requestAnimationFrame(loop); } }
    resize();
    draw(false);
    if (rm) return;
    start();
    window.addEventListener('resize', function () { resize(); });
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(c);
    }
    var hero = $('#inicio');
    hero.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () { mouse.x = -999; mouse.y = -999; });
  }

  /* ---------- Tilt 3D del logo del hero ---------- */
  function initHeroTilt() {
    var hero = $('#inicio'), logo = $('#logo3d'), scene = $('#scene');
    if (!hero || !logo || !fine || rm) return;
    hero.addEventListener('pointermove', function (e) {
      var r = scene.getBoundingClientRect();
      var x = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
      var y = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
      logo.style.setProperty('--ty', (x * 10).toFixed(1) + 'deg');
      logo.style.setProperty('--tx', (-y * 10).toFixed(1) + 'deg');
    });
    hero.addEventListener('pointerleave', function () { logo.style.setProperty('--ty', '0deg'); logo.style.setProperty('--tx', '0deg'); });
  }

  /* ---------- Marquesinas ---------- */
  function initMarquees() {
    $$('.track').forEach(function (t) {
      var g = t.firstElementChild;
      if (!g) return;
      var base = g.innerHTML, guard = 0;
      var need = ((t.parentElement && t.parentElement.clientWidth) || window.innerWidth) * 1.05;
      while (g.scrollWidth < need && guard++ < 10) g.insertAdjacentHTML('beforeend', base);
      var clone = g.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      t.appendChild(clone);
      if (!rm) t.classList.add('ready');
    });
  }

  /* ---------- Tilt de tarjetas y foco de luz ---------- */
  function initTilt(sel, max) {
    if (!fine || rm) return;
    $$(sel).forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - .5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((.5 - y) * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        el.style.setProperty('--mx', (x * r.width).toFixed(0) + 'px');
        el.style.setProperty('--my', (y * r.height).toFixed(0) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Cursor y botones magnéticos ---------- */
  function initCursor() {
    if (!fine || rm) return;
    var cur = $('#cursor');
    if (!cur) return;
    root.classList.add('has-cursor');
    var tx = 0, ty = 0, x = 0, y = 0, run = false;
    function loop() {
      x = lerp(x, tx, .2); y = lerp(y, ty, .2);
      cur.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1) requestAnimationFrame(loop); else run = false;
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY;
      cur.classList.add('on');
      cur.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,summary,label,input,select,textarea')));
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
    $$('.btn-primary').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.translate = (clamp(dx, -1, 1) * 8).toFixed(1) + 'px ' + (clamp(dy, -1, 1) * 8).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    var burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    function set(open) {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    burger.addEventListener('click', function () { set(!root.classList.contains('menu-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (isDesktop()) set(false); });
  }

  /* ---------- Tarjetas que giran ---------- */
  function initFlips() {
    $$('.flip').forEach(function (f) {
      var btn = $('.flip-front', f), back = $('.flip-back', f);
      btn.addEventListener('click', function () {
        var on = f.classList.toggle('is-flipped');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      back.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        f.classList.remove('is-flipped');
        btn.setAttribute('aria-pressed', 'false');
      });
    });
  }

  /* ---------- Frases de la comunidad ---------- */
  function initQuotes() {
    var qs = $$('#quotes .q');
    if (qs.length < 2) return;
    var i = 0;
    setInterval(function () {
      qs[i].classList.remove('on');
      i = (i + 1) % qs.length;
      qs[i].classList.add('on');
    }, 4000);
  }

  /* ---------- FAQ animado (details) ---------- */
  function initFaq() {
    var list = $$('#faqList details');
    if (!list.length) return;
    root.classList.add('faq-js');
    list.forEach(function (d) {
      var s = $('summary', d);
      s.addEventListener('click', function (e) {
        e.preventDefault();
        if (d.classList.contains('is-open')) {
          d.classList.remove('is-open');
          d.classList.add('is-closing');
          setTimeout(function () {
            if (!d.classList.contains('is-open')) d.removeAttribute('open');
            d.classList.remove('is-closing');
          }, 520);
        } else {
          d.setAttribute('open', '');
          requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('is-open'); }); });
        }
      });
    });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function burst(btn) {
    var r = btn.getBoundingClientRect();
    for (var i = 0; i < 14; i++) {
      var h = document.createElement('span');
      h.className = 'heart-burst';
      h.textContent = '♥';
      h.style.left = (r.left + r.width / 2 + (Math.random() - .5) * r.width * .6) + 'px';
      h.style.top = (r.top + r.height / 2) + 'px';
      h.style.setProperty('--hx', ((Math.random() - .5) * 240).toFixed(0) + 'px');
      h.style.animationDelay = (i * 45) + 'ms';
      h.style.fontSize = (1 + Math.random() * 1.2).toFixed(2) + 'rem';
      document.body.appendChild(h);
      setTimeout((function (el) { return function () { el.remove(); }; })(h), 2400);
    }
  }
  function initForm() {
    var form = $('#contactForm');
    if (!form) return;
    var msg = $('#formMsg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'form-msg';
      msg.textContent = '';
      var nombre = $('#fNombre').value.trim();
      if (!nombre) {
        msg.textContent = 'Escribe tu nombre para que podamos atenderte.';
        $('#fNombre').parentElement.classList.add('err');
        $('#fNombre').focus();
        return;
      }
      $('#fNombre').parentElement.classList.remove('err');
      if (!$('#fEdad').checked) {
        msg.textContent = 'Confirma que tienes 18 años o más para continuar.';
        $('#fEdad').focus();
        return;
      }
      if (!WHATSAPP_NUMBER) {
        msg.textContent = 'Por ahora escríbenos desde nuestras redes sociales.';
        return;
      }
      var interes = $('#fInteres').value;
      var envioEl = form.querySelector('input[name="envio"]:checked');
      var envio = envioEl ? envioEl.value : 'A convenir';
      var det = $('#fDetalles').value.trim();
      var texto = 'Hola Isis Velvet 👋 Soy ' + nombre + '. Me interesa: ' + interes + '. Prefiero recibirlo por: ' + envio + '. ' + (det ? det + ' ' : '') + '(Tengo 18 años o más)';
      burst($('#formBtn'));
      var w = window.open(waUrl(texto), '_blank');
      if (!w) { window.location.href = waUrl(texto); }
      msg.classList.add('ok');
      msg.textContent = '¡Listo! Abrimos WhatsApp con tu mensaje.';
    });
    $('#fNombre').addEventListener('input', function () { this.parentElement.classList.remove('err'); });
  }

  /* ---------- Botón de WhatsApp flotante y volver arriba ---------- */
  function initFloat() {
    var bubble = $('#waBubble');
    var shown = false;
    if (bubble && WHATSAPP_NUMBER) {
      setTimeout(function () { if (window.scrollY < 80) { bubble.classList.add('show'); shown = true; } }, 4000);
      setTimeout(function () { bubble.classList.remove('show'); shown = false; }, 10000);
      window.addEventListener('scroll', function () { if (shown) { bubble.classList.remove('show'); shown = false; } }, { passive: true });
    }
    var top = $('#toTop');
    if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' }); });
  }

  /* ---------- Polvo de luz del cubo ---------- */
  function initDust() {
    var d = $('#dust');
    if (!d || rm) return;
    for (var i = 0; i < 22; i++) {
      var s = document.createElement('i');
      s.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      s.style.setProperty('--sz', (2 + Math.random() * 4).toFixed(1) + 'px');
      s.style.setProperty('--t', (9 + Math.random() * 10).toFixed(1) + 's');
      s.style.setProperty('--dl', (-Math.random() * 14).toFixed(1) + 's');
      s.style.setProperty('--dx', ((Math.random() - .5) * 120).toFixed(0) + 'px');
      d.appendChild(s);
    }
  }

  /* ---------- Wordmark ---------- */
  function initWordmark() { wmLetters = $$('#wordmark b'); }

  /* ---------- Arranque ---------- */
  function init() {
    initWhatsApp();
    splitHero();
    runLoader();
    initReveal();
    splitWords();
    initCatalog();
    initSteps();
    initWordmark();
    initMarquees();
    initParticles();
    initHeroTilt();
    initTilt('.cat-card', 8);
    initTilt('.bn-in', 4);
    initCursor();
    initMenu();
    initFlips();
    initQuotes();
    initFaq();
    initForm();
    initFloat();
    initDust();

    if (rm) {
      // Sin movimiento: escenas como bloques normales y estado final visible
      $$('.tl-phrases .ph').forEach(function (p) { p.classList.add('on'); });
      var cube = $('#cube'); if (cube) cube.classList.add('peeled');
      $$('.ship-msg').forEach(function (m) { m.classList.add('on'); });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { setupCatalog(); onScroll(); });
    window.addEventListener('load', function () { setupCatalog(); onScroll(); });
    window.addEventListener('pageshow', onScroll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setupCatalog(); onScroll(); });
    frame();
    setTimeout(function () { setupCatalog(); onScroll(); }, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
