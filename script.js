/* =========================================================
   Isis Velvet Sex Boutique · tienda en línea + landing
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
  var isDesktop = function () { return window.innerWidth >= 900; };
  var fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var hasAnime = !!window.anime;

  /* ---------- WhatsApp ---------- */
  function waUrl(msg) { return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg); }
  function bindWa(scope) {
    if (!WHATSAPP_NUMBER) return;
    $$('[data-wa]', scope).forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  function initWhatsApp() {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); var fb = $('#formBtn'); if (fb) fb.hidden = true; return; }
    bindWa(document);
  }

  /* ---------- Cargador: Abriendo el telón ---------- */
  var loaded = false, deepLink = false;
  var heroChars = [];
  function finishLoader() {
    if (loaded) return;
    loaded = true;
    var l = $('#loader');
    if (l) l.hidden = true;
    root.classList.remove('is-loading');
    root.classList.add('is-loaded');
    heroIn();
    if (deepLink && typeof scrollToShop === 'function') setTimeout(scrollToShop, 120);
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
  var shipLast = -1;
  var steps = [], stepsEl = null, chatMsgs = [], typingEl = null, stepTimers = [], curStep = 0, phoneVisible = false, autoN = 1;
  var wmLetters = [], wmVel = 0, wmT = 0, wmRun = false;
  var lastY = window.scrollY, headerHidden = false, onLight = false;
  var BAR_H = 38; // alto de la barra de anuncio (debe coincidir con --bar-h en styles.css)

  function pinProgress(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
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

    // Barra de anuncio: el encabezado fijo sube al ritmo del scroll hasta quedar pegado arriba
    root.style.setProperty('--ab', Math.max(0, BAR_H - y).toFixed(1) + 'px');
    // Encabezado: se oculta al bajar y reaparece al subir (no mientras el mega-menú está abierto)
    var hdr = $('#hdr');
    if (hdr && megaOpen && Math.abs(dy) > 12) setMega(false);
    if (hdr && !root.classList.contains('menu-open') && !megaOpen) {
      if (y > 140 && dy > 4 && !headerHidden && !hdr.contains(document.activeElement)) { hdr.classList.add('hide'); headerHidden = true; }
      else if ((dy < -4 || y <= 140) && headerHidden) { hdr.classList.remove('hide'); headerHidden = false; }
    }
    // Sobre fondos claros (la tienda) el encabezado cambia a tinta oscura
    var hero = $('#inicio');
    if (hdr && hero) {
      var light = hero.getBoundingClientRect().bottom < 90;
      if (light !== onLight) { onLight = light; hdr.classList.toggle('on-light', light); }
    }

    if (!rm) {
      $$('[data-pin]').forEach(function (sec) {
        var p = pinProgress(sec);
        sec.style.setProperty('--p', p.toFixed(4));
        if (sec.id === 'shipPin') updateShip(p);
      });

      var stack = $('#stack');
      if (stack) {
        var r = stack.getBoundingClientRect();
        var cp = clamp((window.innerHeight - r.top) / (window.innerHeight * 0.75), 0, 1);
        $('#stMain').style.setProperty('--cp', cp.toFixed(3));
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
  }
  function bindMagnetic(scope) {
    if (!fine || rm) return;
    $$('.btn-primary', scope).forEach(function (b) {
      if (b._mag) return;
      b._mag = true;
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.translate = (clamp(dx, -1, 1) * 6).toFixed(1) + 'px ' + (clamp(dy, -1, 1) * 6).toFixed(1) + 'px';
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
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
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

  /* =========================================================
     TIENDA EN LÍNEA · catálogo (catalogo.js), rutas por hash, buscador, mega-menú y «Mi pedido»
     Todo sale de CATEGORIAS y PRODUCTOS. Sin catalogo.js la página sigue viéndose completa
     (las categorías son HTML estático y el resto cae al catálogo de WhatsApp).
     ========================================================= */
  var CAT = (typeof CATEGORIAS !== 'undefined' && Array.isArray(CATEGORIAS)) ? CATEGORIAS : [];
  var PRO = (typeof PRODUCTOS !== 'undefined' && Array.isArray(PRODUCTOS)) ? PRODUCTOS : [];
  var catBy = {}, subBy = {}, proBy = {}, stext = {};
  CAT.forEach(function (c) {
    catBy[c.slug] = c; subBy[c.slug] = {};
    (c.subcategorias || []).forEach(function (s) { subBy[c.slug][s.slug] = s; });
  });
  PRO.forEach(function (p) { proBy[p.id] = p; });

  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function money(n) { return '$' + Number(n).toLocaleString('es-MX') + ' MXN'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function cssVars(c) { return '--c:' + c.color + ';--ink-c:' + c.tinta; }
  function catOf(p) { return p.categoria ? catBy[p.categoria] || null : null; }
  function subOf(p) { var c = catOf(p); return (c && p.subcategoria && subBy[c.slug][p.subcategoria]) || null; }
  function tagOf(p) { var c = catOf(p), s = subOf(p); return c ? c.nombre + (s ? ' · ' + s.nombre : '') : (p.etiqueta || 'Catálogo'); }
  function productMsg(p) {
    var c = catOf(p);
    return 'Hola Isis Velvet, me interesa «' + p.nombre + '»' + (c ? ' (' + c.nombre + ')' : '') + '. ' + (p.precio != null ? '¿Está disponible?' : '¿Está disponible y cuánto cuesta?');
  }
  function routeForProduct(p) {
    var c = catOf(p), s = subOf(p);
    if (c && s) return '#/tienda/' + c.slug + '/' + s.slug;
    if (c) return '#/tienda/' + c.slug;
    return '#/tienda?q=' + encodeURIComponent(p.nombre);
  }
  function announce(msg) {
    var l = $('#orderLive');
    if (!l) return;
    l.textContent = '';
    setTimeout(function () { l.textContent = msg; }, 60);
  }

  /* ---------- Búsqueda ---------- */
  function tokens(q) { return norm(q).split(/\s+/).filter(Boolean); }
  function productText(p) {
    if (stext[p.id]) return stext[p.id];
    var c = catOf(p), s = subOf(p);
    stext[p.id] = norm([p.nombre, p.descripcion, p.etiqueta, c && c.nombre, s && s.nombre, (p.detalles || []).join(' ')].filter(Boolean).join(' '));
    return stext[p.id];
  }
  function matchProducts(q) {
    var t = tokens(q);
    if (!t.length) return [];
    return PRO.filter(function (p) { var h = productText(p); return t.every(function (w) { return h.indexOf(w) > -1; }); });
  }
  function matchLinks(q) {
    var t = tokens(q), out = [];
    if (!t.length) return out;
    CAT.forEach(function (c) {
      var h = norm(c.nombre + ' ' + (c.subcategorias || []).map(function (s) { return s.nombre; }).join(' '));
      if (t.every(function (w) { return h.indexOf(w) > -1; })) out.push({ href: '#/tienda/' + c.slug, label: c.nombre, c: c });
      (c.subcategorias || []).forEach(function (s) {
        var hs = norm(s.nombre);
        if (t.every(function (w) { return hs.indexOf(w) > -1; })) out.push({ href: '#/tienda/' + c.slug + '/' + s.slug, label: s.nombre + ' · ' + c.nombre, c: c });
      });
    });
    return out;
  }
  function linkChip(l, small) {
    return '<a class="chip' + (small ? ' chip-sm' : '') + '" style="' + cssVars(l.c) + '" href="' + l.href + '"><i class="dot" aria-hidden="true"></i>' + esc(l.label) + '</a>';
  }

  /* ---------- Rutas por hash ---------- */
  var shop = { view: 'destacados', cat: null, sub: null, q: '' };
  function defaultRoute() { return { view: 'destacados', cat: null, sub: null, q: '' }; }
  function qOf(r) { return (r.q || '').trim(); }
  function parseRoute() {
    var m = /^#\/tienda(?:\/([a-z0-9-]+))?(?:\/([a-z0-9-]+))?(?:\?(.*))?$/.exec(location.hash || '');
    if (!m) return null;
    var r = defaultRoute();
    r.view = 'todos';
    if (m[3]) {
      m[3].split('&').forEach(function (kv) {
        var p = kv.split('=');
        if (p[0] !== 'q') return;
        try { r.q = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); } catch (e) { r.q = p[1] || ''; }
      });
    }
    r.q = r.q.slice(0, 80);
    if (m[1] === 'destacados') r.view = 'destacados';
    else if (m[1] && m[1] !== 'todos' && catBy[m[1]]) {
      r.view = 'cat'; r.cat = m[1];
      if (m[2] && subBy[m[1]][m[2]]) { r.view = 'sub'; r.sub = m[2]; }
    }
    return r;
  }
  function hashOf(r, withQ) {
    var h = '#/tienda';
    if (r.view === 'destacados') h += '/destacados';
    else if (r.cat) { h += '/' + r.cat; if (r.sub) h += '/' + r.sub; }
    if (withQ && qOf(r)) h += '?q=' + encodeURIComponent(qOf(r));
    return h;
  }
  function replaceUrl() {
    var h = hashOf(shop, true);
    if (location.hash === h || !(window.history && history.replaceState)) return;
    try { history.replaceState(null, '', h); } catch (e) { /* sin historial: no pasa nada */ }
  }
  function productsFor(r) {
    var q = qOf(r);
    if (q) return matchProducts(q);
    if (r.view === 'destacados') return PRO.filter(function (p) { return p.destacado; });
    if (r.view === 'cat') return PRO.filter(function (p) { return p.categoria === r.cat; });
    if (r.view === 'sub') return PRO.filter(function (p) { return p.categoria === r.cat && p.subcategoria === r.sub; });
    return PRO.slice();
  }
  function scrollToShop() {
    var t = $('#shopTop') || $('#tienda');
    if (!t) return;
    var y = t.getBoundingClientRect().top + window.scrollY - 92;
    window.scrollTo({ top: Math.max(0, y), behavior: rm ? 'auto' : 'smooth' });
  }

  /* ---------- Vista de tienda ---------- */
  function chipsHtml(r) {
    var q = !!qOf(r);
    function cur(on) { return on && !q ? ' aria-current="true"' : ''; }
    var h = '<li><a class="chip" href="#/tienda"' + cur(r.view === 'todos') + '>Todos</a></li>' +
            '<li><a class="chip" href="#/tienda/destacados"' + cur(r.view === 'destacados') + '>Destacados</a></li>';
    CAT.forEach(function (c) {
      var on = (r.view === 'cat' || r.view === 'sub') && r.cat === c.slug;
      var mark = c.grupo === 'zona' ? '<img class="chip-av" src="' + esc(c.imagen) + '" width="' + c.ancho + '" height="' + c.alto + '" alt="" loading="lazy">' : '<i class="dot" aria-hidden="true"></i>';
      h += '<li><a class="chip" style="' + cssVars(c) + '" href="#/tienda/' + c.slug + '"' + cur(on) + '>' + mark + esc(c.corto || c.nombre) + '</a></li>';
    });
    return h;
  }
  function headHtml(r, c, s) {
    var q = qOf(r);
    if (q) return '<div class="sec-title-row"><h3 class="sec-title">Resultados para «' + esc(q) + '»</h3></div>';
    if (r.view === 'destacados') return '<div class="sec-title-row"><h3 class="sec-title">Destacados</h3><a class="see-all" href="#/tienda">Ver todos los productos</a></div>';
    if (!c) return '<div class="sec-title-row"><h3 class="sec-title">Todos los productos</h3></div>';
    if (c.grupo === 'categoria') {
      return '<div class="vh vh-banner" style="' + cssVars(c) + '"><img src="' + esc(c.imagen) + '" width="' + c.ancho + '" height="' + c.alto + '" alt="' + esc(c.alt) + '" decoding="async"><h3 class="sr-only">' + esc(c.nombre) + (s ? ': ' + esc(s.nombre) : '') + '</h3></div>';
    }
    return '<div class="vh vh-zone" style="' + cssVars(c) + '"><img src="' + esc(c.imagen) + '" width="' + c.ancho + '" height="' + c.alto + '" alt="' + esc(c.alt) + '" decoding="async"><div><h3 class="vh-title">' + esc(c.nombre) + '</h3><p>' + (s ? esc(s.nombre) : plural(c.subcategorias.length, 'subcategoría', 'subcategorías')) + '</p></div></div>';
  }
  function barHtml(r, c, s, n) {
    var crumbs;
    if (qOf(r)) crumbs = '<li><a href="#/tienda">Tienda</a></li><li><span aria-current="page">Resultados</span></li>';
    else if (r.view === 'destacados') crumbs = '<li><a href="#/tienda">Tienda</a></li><li><span aria-current="page">Destacados</span></li>';
    else if (c && s) crumbs = '<li><a href="#/tienda">Tienda</a></li><li><a href="#/tienda/' + c.slug + '">' + esc(c.nombre) + '</a></li><li><span aria-current="page">' + esc(s.nombre) + '</span></li>';
    else if (c) crumbs = '<li><a href="#/tienda">Tienda</a></li><li><span aria-current="page">' + esc(c.nombre) + '</span></li>';
    else crumbs = '<li><span aria-current="page">Tienda</span></li>';
    if (!qOf(r) && !c) return '';
    return '<div class="view-bar"><nav aria-label="Migas de pan"><ol class="crumbs">' + crumbs + '</ol></nav><p class="view-count">' + plural(n, 'producto', 'productos') + '</p></div>';
  }
  function subChipsHtml(r, c) {
    if (!c) return '';
    var h = '<li><a class="chip chip-sm" style="' + cssVars(c) + '" href="#/tienda/' + c.slug + '"' + (r.view === 'cat' ? ' aria-current="true"' : '') + '>Todas</a></li>';
    c.subcategorias.forEach(function (s) {
      var n = PRO.filter(function (p) { return p.categoria === c.slug && p.subcategoria === s.slug; }).length;
      h += '<li><a class="chip chip-sm" style="' + cssVars(c) + '" href="#/tienda/' + c.slug + '/' + s.slug + '"' + (r.view === 'sub' && r.sub === s.slug ? ' aria-current="true"' : '') + '>' + esc(s.nombre) + (n ? ' <small>' + n + '</small>' : '') + '</a></li>';
    });
    return '<nav class="subchips" aria-label="Subcategorías de ' + esc(c.nombre) + '"><ul>' + h + '</ul></nav>';
  }
  function matchLinksHtml(q) {
    var l = matchLinks(q);
    if (!l.length) return '';
    return '<nav class="matchcats" aria-label="Categorías que coinciden"><p>Categorías que coinciden</p><ul>' + l.map(function (x) { return '<li>' + linkChip(x, true) + '</li>'; }).join('') + '</ul></nav>';
  }
  function cardHtml(p, i) {
    var c = catOf(p);
    var media = p.imagen
      ? '<img src="' + esc(p.imagen) + '" width="' + (p.ancho || 640) + '" height="' + (p.alto || 640) + '" alt="' + esc(p.alt || p.nombre) + '" loading="lazy" decoding="async">'
      : '<span class="p-ph" aria-hidden="true"><img class="sticker" src="assets/logo.png" width="400" height="400" alt="" loading="lazy"></span>';
    var chips = (p.detalles && p.detalles.length) ? '<ul class="p-chips" aria-label="Detalles">' + p.detalles.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' : '';
    var price = p.precio != null ? '<p class="p-price">' + esc(money(p.precio)) + '</p>' : '<p class="p-price p-quote">Cotiza tu precio por WhatsApp</p>';
    return '<li><article class="p-card" data-id="' + esc(p.id) + '" style="' + (c ? cssVars(c) + ';' : '') + '--i:' + i + '">' +
      '<div class="p-media">' + media + '<span class="p-incart" aria-hidden="true"></span></div>' +
      '<div class="p-body"><p class="p-tag">' + esc(tagOf(p)) + '</p><h4 class="p-name">' + esc(p.nombre) + '</h4><p class="p-desc">' + esc(p.descripcion) + '</p>' + chips + price +
      '<div class="p-actions">' +
        '<button class="btn btn-primary btn-sm" type="button" data-add="' + esc(p.id) + '" aria-label="Agregar a mi pedido: ' + esc(p.nombre) + '"><span>Agregar a mi pedido</span></button>' +
        '<a class="btn btn-line btn-sm" href="#contacto" data-wa="' + esc(productMsg(p)) + '" aria-label="Pedir por WhatsApp: ' + esc(p.nombre) + '"><svg class="ico-s fill" aria-hidden="true"><use href="#i-whatsapp"/></svg><span>Pedir por WhatsApp</span></a>' +
      '</div></div></article></li>';
  }
  function ctaCardHtml(i) {
    return '<li class="p-cta"><div class="cta-card" style="--i:' + i + '"><h4>¿Buscas algo más?</h4><p>Pide el catálogo completo por WhatsApp o mándanos una foto de lo que quieres y lo cotizamos.</p><div class="btns">' +
      '<a class="btn btn-primary btn-sm" href="#contacto" data-wa="Hola Isis Velvet, ¿me mandas el catálogo completo?"><span>Pedir el catálogo</span></a>' +
      '<a class="btn btn-line btn-sm" href="https://wa.me/p/28689819090618769/5215652882889" target="_blank" rel="noopener"><span>Ver catálogo en WhatsApp</span></a></div></div></li>';
  }
  function emptyHtml(r, c, s) {
    var q = qOf(r), title, body, msg, btn;
    if (q) {
      title = 'No encontramos «' + esc(q) + '» por ahora';
      body = 'Cuéntanos qué buscas o mándanos una foto y lo cotizamos por WhatsApp.';
      msg = 'Hola Isis Velvet, busco «' + q + '». ¿Lo tienen o me ayudan a cotizarlo?';
      btn = 'Preguntar por WhatsApp';
    } else if (c) {
      var name = s ? s.nombre + ' (' + c.nombre + ')' : c.nombre;
      title = 'Estamos actualizando esta sección';
      body = 'Pide el catálogo de <b>' + esc(name) + '</b> por WhatsApp.';
      msg = 'Hola Isis Velvet, ¿me mandas el catálogo de ' + name + '?';
      btn = 'Pedir el catálogo de ' + (s ? s.nombre : c.nombre);
    } else {
      title = 'Estamos actualizando esta sección';
      body = 'Pide el catálogo completo por WhatsApp.';
      msg = 'Hola Isis Velvet, ¿me mandas el catálogo completo?';
      btn = 'Pedir el catálogo';
    }
    return '<div class="empty" role="status"' + (c ? ' style="' + cssVars(c) + '"' : '') + '><img class="sticker" src="assets/logo.png" width="400" height="400" alt="" loading="lazy">' +
      '<h4>' + title + '</h4><p>' + body + '</p>' +
      '<a class="btn btn-primary" href="#contacto" data-wa="' + esc(msg) + '"><span>' + esc(btn) + '</span><svg class="ico-s" aria-hidden="true"><use href="#i-arrow"/></svg></a>' +
      ((c || q) ? '<a class="link-more" href="#/tienda">Ver todos los productos</a>' : '') + '</div>';
  }
  function renderShop() {
    var view = $('#shopView');
    if (!view || !CAT.length) return;
    var r = shop, q = qOf(r);
    var c = r.cat ? catBy[r.cat] : null;
    var s = (c && r.sub) ? subBy[c.slug][r.sub] : null;
    var list = productsFor(r);
    var chips = $('#shopCats'); if (chips) chips.innerHTML = chipsHtml(r);
    var qi = $('#shopQ'); if (qi && qi.value.trim() !== q) qi.value = r.q;
    var clr = $('#shopClear'); if (clr) clr.hidden = !q;
    view.innerHTML = headHtml(r, c, s) + barHtml(r, c, s, list.length) + (q ? matchLinksHtml(q) : subChipsHtml(r, c)) +
      (list.length ? '<ul class="p-grid">' + list.map(cardHtml).join('') + ((!q && !c) ? ctaCardHtml(list.length) : '') + '</ul>' : emptyHtml(r, c, s));
    bindWa(view); bindMagnetic(view); syncCards();
    var st = $('#shopStatus');
    if (st) st.textContent = (q ? 'Resultados para ' + q : (s ? s.nombre : (c ? c.nombre : (r.view === 'destacados' ? 'Destacados' : 'Todos los productos')))) + ': ' + plural(list.length, 'producto', 'productos') + '.';
  }
  function initShop() {
    var qi = $('#shopQ'), form = $('#shopSearch'), clr = $('#shopClear'), timer = 0;
    if (qi) {
      qi.addEventListener('input', function () {
        shop.q = qi.value.slice(0, 80);
        clearTimeout(timer);
        timer = setTimeout(function () { renderShop(); replaceUrl(); }, 140);
      });
    }
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); renderShop(); replaceUrl(); if (qi) qi.blur(); });
    if (clr) clr.addEventListener('click', function () { shop.q = ''; if (qi) { qi.value = ''; qi.focus(); } renderShop(); replaceUrl(); });
    window.addEventListener('hashchange', function () {
      var r = parseRoute();
      if (r) { shop = r; renderShop(); closeLayer(true); scrollToShop(); }
      else if ((!location.hash || location.hash === '#') && (shop.view !== 'destacados' || shop.cat || qOf(shop))) { shop = defaultRoute(); renderShop(); }
    });
    // Mismo enlace dos veces: no hay hashchange, pero sí queremos volver a la tienda
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/tienda"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a.getAttribute('href') === location.hash) { e.preventDefault(); closeLayer(true); setMega(false); scrollToShop(); }
    });
    var r0 = parseRoute();
    shop = r0 || defaultRoute();
    renderShop();
    return !!r0;
  }

  /* ---------- Capas (búsqueda y «Mi pedido»): foco atrapado, Esc, inert ---------- */
  var layerBack = null, layer = { el: null, opener: null, hidden: [] };
  var SKIP = /^(SCRIPT|NOSCRIPT|STYLE|LINK|TEMPLATE|svg)$/i;
  function setInert(on, keep) {
    if (on) {
      Array.prototype.slice.call(document.body.children).forEach(function (n) {
        if (n === keep || n === layerBack || SKIP.test(n.tagName) || n.id === 'loader') return;
        layer.hidden.push({ n: n, aria: n.getAttribute('aria-hidden'), inert: n.hasAttribute('inert') });
        n.setAttribute('inert', '');
        n.setAttribute('aria-hidden', 'true');
      });
    } else {
      layer.hidden.forEach(function (h) {
        if (!h.inert) h.n.removeAttribute('inert');
        if (h.aria === null) h.n.removeAttribute('aria-hidden'); else h.n.setAttribute('aria-hidden', h.aria);
      });
      layer.hidden = [];
    }
  }
  function openLayer(el, opener, focusEl) {
    if (!el) return;
    if (layer.el) closeLayer(true);
    setMega(false);
    layer.el = el;
    layer.opener = opener || document.activeElement;
    el.classList.add('open');
    if (layerBack) layerBack.classList.add('on');
    root.classList.add('layer-open');
    setInert(true, el);
    setTimeout(function () { try { (focusEl || el).focus({ preventScroll: true }); } catch (e) { /* nada */ } }, 40);
  }
  function closeLayer(silent) {
    var el = layer.el;
    if (!el) return;
    el.classList.remove('open');
    if (layerBack) layerBack.classList.remove('on');
    root.classList.remove('layer-open');
    setInert(false);
    var op = layer.opener;
    layer.el = null; layer.opener = null;
    if (!silent && op && document.contains(op)) { try { op.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  }
  function initLayers() {
    layerBack = $('#layerBack');
    if (layerBack) layerBack.addEventListener('click', function () { closeLayer(); });
    var sEl = $('#search');
    if (sEl) sEl.addEventListener('click', function (e) { if (e.target === sEl) closeLayer(); });
    document.addEventListener('keydown', function (e) {
      if (!layer.el) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLayer(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])', layer.el)
        .filter(function (n) { return n.getClientRects().length > 0 && n.getAttribute('tabindex') !== '-1'; });
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1], act = document.activeElement, inside = layer.el.contains(act);
      if (e.shiftKey && (act === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (act === last || !inside)) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Mega-menú «Quiero comprar» (escritorio) ---------- */
  var megaOpen = false, megaTimer = 0, megaBtn = null;
  function setMega(open) {
    if (!megaBtn) return;
    megaOpen = !!open;
    var hdr = $('#hdr');
    if (hdr) hdr.classList.toggle('mega-on', megaOpen);
    megaBtn.setAttribute('aria-expanded', megaOpen ? 'true' : 'false');
  }
  function buildMega() {
    var hdr = $('#hdr'), link = $('#navBuy');
    if (!hdr || !link || !CAT.length) return;
    function group(c) {
      var head = c.grupo === 'zona'
        ? '<img src="' + esc(c.imagen) + '" width="' + c.ancho + '" height="' + c.alto + '" alt="" loading="lazy">'
        : '<i class="dot" aria-hidden="true"></i>';
      return '<div class="mg" style="' + cssVars(c) + '"><a class="mg-head" href="#/tienda/' + c.slug + '">' + head + '<span>' + esc(c.nombre) + '</span></a><ul>' +
        c.subcategorias.map(function (s) { return '<li><a href="#/tienda/' + c.slug + '/' + s.slug + '">' + esc(s.nombre) + '</a></li>'; }).join('') + '</ul></div>';
    }
    var arrow = '<svg class="ico-s" aria-hidden="true"><use href="#i-arrow"/></svg>';
    var aside = '<div class="mega-aside"><a href="#/tienda"><span>Todos los productos</span>' + arrow + '</a><a href="#/tienda/destacados"><span>Destacados</span>' + arrow + '</a>' +
      '<a href="https://wa.me/p/28689819090618769/5215652882889" target="_blank" rel="noopener"><span>Catálogo en WhatsApp</span>' + arrow + '</a></div>';
    var mega = document.createElement('div');
    mega.className = 'mega'; mega.id = 'mega';
    mega.setAttribute('role', 'region'); mega.setAttribute('aria-label', 'Categorías de la tienda');
    mega.innerHTML = '<div class="mega-row"><p class="mega-label">Por zona</p>' + CAT.filter(function (c) { return c.grupo === 'zona'; }).map(group).join('') + aside + '</div>' +
      '<div class="mega-row"><p class="mega-label">Por categoría</p>' + CAT.filter(function (c) { return c.grupo !== 'zona'; }).map(group).join('') + '</div>';
    hdr.appendChild(mega);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'navBuy'; btn.className = 'nav-buy';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mega');
    btn.innerHTML = 'Quiero comprar <svg class="ico-s chev" aria-hidden="true"><use href="#i-chev"/></svg>';
    link.replaceWith(btn);
    megaBtn = btn;
    btn.addEventListener('click', function () { setMega(!megaOpen); });
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(megaTimer); setMega(true); } });
    hdr.addEventListener('pointerenter', function () { clearTimeout(megaTimer); });
    hdr.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && megaOpen) { clearTimeout(megaTimer); megaTimer = setTimeout(function () { setMega(false); }, 260); } });
    hdr.addEventListener('focusout', function (e) { if (megaOpen && e.relatedTarget && !hdr.contains(e.relatedTarget)) setMega(false); });
    mega.addEventListener('click', function (e) { if (e.target.closest('a')) setMega(false); });
    document.addEventListener('click', function (e) { if (megaOpen && !hdr.contains(e.target)) setMega(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && megaOpen) { setMega(false); btn.focus(); } });
  }

  /* ---------- Menú móvil: acordeón de categorías ---------- */
  function buildMobileMenu() {
    var box = $('#menuShop');
    if (!box || !CAT.length) return;
    box.innerHTML = '<p class="m-label">Quiero comprar</p><a class="m-all" href="#/tienda">Todos los productos</a>' + CAT.map(function (c) {
      return '<details class="m-acc" style="' + cssVars(c) + '"><summary><span>' + esc(c.nombre) + '</span><svg class="ico-s chev" aria-hidden="true"><use href="#i-chev"/></svg></summary><ul>' +
        '<li><a href="#/tienda/' + c.slug + '">Ver todo en ' + esc(c.nombre) + '</a></li>' +
        c.subcategorias.map(function (s) { return '<li><a href="#/tienda/' + c.slug + '/' + s.slug + '">' + esc(s.nombre) + '</a></li>'; }).join('') + '</ul></details>';
    }).join('');
  }

  /* ---------- Buscador del encabezado ---------- */
  function initSearch() {
    var el = $('#search'), btn = $('#searchBtn'), inp = $('#searchQ'), res = $('#searchRes'), form = $('#searchForm'), close = $('#searchClose');
    if (!el || !btn || !inp || !res || !CAT.length) { if (btn) btn.hidden = true; return; }
    function paint() {
      var q = inp.value.trim(), h = '';
      if (!q) {
        res.innerHTML = '<div><p class="sr-label">Explora por categoría</p><div class="sr-chips">' + CAT.map(function (c) { return linkChip({ href: '#/tienda/' + c.slug, label: c.corto || c.nombre, c: c }); }).join('') + '</div></div>';
        return;
      }
      var links = matchLinks(q), prods = matchProducts(q);
      if (links.length) h += '<div><p class="sr-label">Categorías</p><div class="sr-chips">' + links.slice(0, 8).map(function (l) { return linkChip(l); }).join('') + '</div></div>';
      if (prods.length) {
        h += '<div><p class="sr-label">Productos</p><ul class="sr-list">' + prods.slice(0, 6).map(function (p) {
          var img = p.imagen ? '<img src="' + esc(p.imagen) + '" width="56" height="56" alt="" loading="lazy">' : '<img src="assets/logo.png" width="56" height="56" alt="" loading="lazy">';
          return '<li><a class="sr-item" href="' + routeForProduct(p) + '">' + img + '<span><b>' + esc(p.nombre) + '</b><small>' + esc(tagOf(p)) + '</small></span></a></li>';
        }).join('') + '</ul></div>';
      }
      if (!links.length && !prods.length) {
        h = '<div class="sr-empty"><p>No encontramos «' + esc(q) + '». Cuéntanos qué buscas y lo cotizamos por WhatsApp.</p><a class="btn btn-primary btn-sm" href="#contacto" data-wa="' + esc('Hola Isis Velvet, busco «' + q + '». ¿Lo tienen o me ayudan a cotizarlo?') + '"><span>Preguntar por WhatsApp</span></a></div>';
      } else {
        h += '<a class="sr-all" href="#/tienda?q=' + encodeURIComponent(q) + '">Ver todos los resultados en la tienda</a>';
      }
      res.innerHTML = h;
      bindWa(res);
    }
    btn.addEventListener('click', function () { inp.value = ''; paint(); openLayer(el, btn, inp); });
    if (close) close.addEventListener('click', function () { closeLayer(); });
    inp.addEventListener('input', paint);
    res.addEventListener('click', function (e) { if (e.target.closest('a[href^="#/"]')) closeLayer(true); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = inp.value.trim();
      if (!q) return;
      var h = '#/tienda?q=' + encodeURIComponent(q);
      if (location.hash === h) { shop.q = q; renderShop(); closeLayer(true); scrollToShop(); }
      else location.hash = h;
    });
  }

  /* ---------- Mi pedido ---------- */
  var STORE_KEY = 'isisvelvet.pedido.v1';
  var order = { items: [], notes: '' };
  function loadOrder() {
    try {
      var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!d || !Array.isArray(d.items)) return;
      order.items = d.items.filter(function (it) { return it && proBy[it.id]; }).map(function (it) { return { id: String(it.id), qty: clamp(parseInt(it.qty, 10) || 1, 1, 99) }; });
      order.notes = typeof d.notes === 'string' ? d.notes.slice(0, 500) : '';
    } catch (e) { /* sin almacenamiento: el pedido vive solo en esta visita */ }
  }
  function saveOrder() { try { localStorage.setItem(STORE_KEY, JSON.stringify(order)); } catch (e) { /* idem */ } }
  function findItem(id) { for (var i = 0; i < order.items.length; i++) if (order.items[i].id === id) return order.items[i]; return null; }
  function orderCount() { return order.items.reduce(function (s, it) { return s + it.qty; }, 0); }
  function setQty(id, qty) {
    qty = clamp(qty | 0, 0, 99);
    var it = findItem(id);
    if (!it && qty > 0) order.items.push({ id: id, qty: qty });
    else if (it && qty <= 0) order.items = order.items.filter(function (x) { return x.id !== id; });
    else if (it) it.qty = qty;
    saveOrder();
    renderOrder();
  }
  function orderText() {
    var lines = order.items.map(function (it, i) {
      var p = proBy[it.id];
      return (i + 1) + '. ' + p.nombre + ' × ' + it.qty + (p.precio != null ? ' (' + money(p.precio) + ' c/u)' : '');
    });
    var t = 'Hola Isis Velvet 👋 Quiero hacer este pedido:\n\n' + lines.join('\n');
    var n = order.notes.trim();
    if (n) t += '\n\nNotas: ' + n;
    return t + '\n\n¿Me confirman disponibilidad, total y forma de entrega? ¡Gracias!';
  }
  function lineHtml(it) {
    var p = proBy[it.id], n = esc(p.nombre);
    var img = '<img class="o-img" src="' + esc(p.imagen || 'assets/logo.png') + '" width="64" height="64" alt="">';
    return '<li class="o-line" data-id="' + esc(p.id) + '">' + img + '<div><p class="o-name">' + n + '</p><p class="o-sub">' + esc(tagOf(p)) + ' · ' + (p.precio != null ? esc(money(p.precio)) + ' c/u' : 'Cotiza por WhatsApp') + '</p>' +
      '<div class="o-qty" role="group" aria-label="Cantidad de ' + n + '"><button type="button" data-qty="-1" aria-label="Quitar una unidad de ' + n + '"><svg class="ico-s" aria-hidden="true"><use href="#i-minus"/></svg></button>' +
      '<output aria-label="Cantidad">' + it.qty + '</output><button type="button" data-qty="1" aria-label="Agregar una unidad de ' + n + '"><svg class="ico-s" aria-hidden="true"><use href="#i-plus"/></svg></button></div></div>' +
      '<button class="o-del" type="button" data-del aria-label="Quitar ' + n + ' de mi pedido">Quitar</button></li>';
  }
  function syncCards() {
    $$('.p-card').forEach(function (card) {
      var it = findItem(card.getAttribute('data-id'));
      card.classList.toggle('in-cart', !!it);
      var b = $('.p-incart', card);
      if (b) b.textContent = it ? 'En tu pedido ×' + it.qty : '';
    });
  }
  function renderOrder() {
    var n = orderCount();
    var badge = $('#orderBadge'); if (badge) { badge.textContent = n; badge.hidden = n === 0; }
    var fab = $('#orderFab'); if (fab) { fab.classList.toggle('show', n > 0); fab.setAttribute('aria-label', n ? 'Abrir Mi pedido, ' + plural(n, 'producto', 'productos') : 'Abrir Mi pedido'); }
    var fn = $('#orderFabN'); if (fn) fn.textContent = n;
    var ob = $('#orderBtn'); if (ob) ob.setAttribute('aria-label', n ? 'Abrir Mi pedido, ' + plural(n, 'producto', 'productos') : 'Abrir Mi pedido');
    var drawer = $('#orderDrawer'); if (drawer) drawer.classList.toggle('is-empty', n === 0);
    var list = $('#orderList'); if (list) list.innerHTML = order.items.map(lineHtml).join('');
    var notes = $('#orderNotes'); if (notes && document.activeElement !== notes) notes.value = order.notes;
    var tot = $('#orderTotal');
    if (tot) {
      if (!n) tot.textContent = '';
      else if (order.items.every(function (it) { return proBy[it.id].precio != null; })) {
        tot.textContent = plural(n, 'producto', 'productos') + ' · Total estimado: ' + money(order.items.reduce(function (s, it) { return s + proBy[it.id].precio * it.qty; }, 0));
      } else tot.textContent = plural(n, 'producto', 'productos') + ' · El total te lo confirmamos por WhatsApp.';
    }
    var send = $('#orderSend');
    if (send) {
      send.hidden = !WHATSAPP_NUMBER;
      if (!n || !WHATSAPP_NUMBER) { send.setAttribute('aria-disabled', 'true'); send.setAttribute('tabindex', '-1'); send.setAttribute('href', '#'); }
      else { send.removeAttribute('aria-disabled'); send.removeAttribute('tabindex'); send.setAttribute('href', waUrl(orderText())); }
    }
    syncCards();
  }
  function bump(el) {
    if (!el || rm) return;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    setTimeout(function () { el.classList.remove('bump'); }, 700);
  }
  function initOrder() {
    loadOrder();
    var drawer = $('#orderDrawer'), list = $('#orderList'), notes = $('#orderNotes'), status = $('#orderStatus');
    if (!drawer) return;
    [$('#orderBtn'), $('#orderFab')].forEach(function (b) {
      if (b) b.addEventListener('click', function () { if (status) status.textContent = ''; openLayer(drawer, b, $('#orderClose')); });
    });
    $('#orderClose').addEventListener('click', function () { closeLayer(); });
    $('#orderEmptyLink').addEventListener('click', function () { closeLayer(true); });
    list.addEventListener('click', function (e) {
      var q = e.target.closest('[data-qty]'), d = e.target.closest('[data-del]');
      var line = e.target.closest('.o-line');
      if ((!q && !d) || !line) return;
      var id = line.getAttribute('data-id'), it = findItem(id), name = proBy[id] ? proBy[id].nombre : '';
      if (q) setQty(id, (it ? it.qty : 0) + parseInt(q.getAttribute('data-qty'), 10));
      else setQty(id, 0);
      var again = null;
      if (q && findItem(id)) $$('.o-line', list).forEach(function (l) { if (l.getAttribute('data-id') === id) again = $('[data-qty="' + q.getAttribute('data-qty') + '"]', l); });
      var target = again || $('.o-line [data-qty]', list) || $('#orderClose');
      if (target) target.focus();
      announce(d || !findItem(id) ? name + ' quitado de tu pedido.' : name + ': ' + findItem(id).qty + (findItem(id).qty === 1 ? ' unidad.' : ' unidades.'));
    });
    notes.addEventListener('input', function () { order.notes = notes.value.slice(0, 500); saveOrder(); renderOrder(); });
    $('#orderClear').addEventListener('click', function () { order.items = []; order.notes = ''; saveOrder(); renderOrder(); announce('Tu pedido quedó vacío.'); var c = $('#orderClose'); if (c) c.focus(); });
    $('#orderSend').addEventListener('click', function (e) {
      if (this.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
      if (status) status.textContent = 'Abrimos WhatsApp con tu pedido. Si no se abrió, toca el botón otra vez.';
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-add]');
      if (!b) return;
      var id = b.getAttribute('data-add'), p = proBy[id];
      if (!p) return;
      var it = findItem(id);
      setQty(id, (it ? it.qty : 0) + 1);
      var sp = $('span', b);
      b.classList.add('is-added');
      if (sp) sp.textContent = 'Agregado';
      clearTimeout(b._t);
      b._t = setTimeout(function () { b.classList.remove('is-added'); if (sp) sp.textContent = 'Agregar a mi pedido'; }, 1500);
      bump($('#orderFab')); bump($('#orderBtn'));
      announce(p.nombre + ' agregado. Tu pedido tiene ' + plural(orderCount(), 'producto', 'productos') + '.');
    });
    renderOrder();
  }

  function initStore() {
    if (!CAT.length) { var ob = $('#orderBtn'); if (ob) ob.hidden = true; return false; }
    initLayers();
    var deep = initShop();
    buildMega();
    buildMobileMenu();
    initSearch();
    initOrder();
    return deep;
  }

  /* ---------- Arranque ---------- */
  function init() {
    initWhatsApp();
    splitHero();
    runLoader();
    initReveal();
    initSteps();
    initWordmark();
    initMarquees();
    initParticles();
    initHeroTilt();
    initCursor();
    initMenu();
    initFlips();
    initQuotes();
    initFaq();
    initForm();
    initFloat();
    initDust();
    deepLink = initStore();
    initTilt('.tile', 7);
    bindMagnetic(document);

    if (rm) {
      // Sin movimiento: escenas como bloques normales y estado final visible
      var cube = $('#cube'); if (cube) cube.classList.add('peeled');
      $$('.ship-msg').forEach(function (m) { m.classList.add('on'); });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    window.addEventListener('pageshow', onScroll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
    frame();
    setTimeout(onScroll, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
