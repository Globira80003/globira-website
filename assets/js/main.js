/* =========================================================
   GLOBIRA: Page interactions & scroll choreography (GSAP)
   ========================================================= */
(function () {
  'use strict';
  var q = function (s, c) { return (c || document).querySelector(s); };
  var qa = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var cfg = window.GLOBIRA_CONFIG || {};
  var contact = cfg.contact || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- config → page ---------- */
  qa('[data-config]').forEach(function (el) {
    var v = contact[el.getAttribute('data-config')];
    if (v) el.textContent = v;
  });
  var cEmail = q('#cEmail'), cPhone = q('#cPhone');
  if (cEmail && contact.email) cEmail.href = 'mailto:' + contact.email;
  if (cPhone && contact.phone) cPhone.href = 'tel:' + contact.phone.replace(/[^\d+]/g, '');
  var yr = q('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- floating WhatsApp ---------- */
  var waFloat = q('#waFloat');
  if (waFloat) {
    if (contact.whatsapp) waFloat.href = 'https://wa.me/' + contact.whatsapp + '?text=' + encodeURIComponent('Hello Globira, I would like to know more about your products.');
    var waSeen = false;
    try { waSeen = sessionStorage.getItem('globiraWaHint') === '1'; } catch (e) {}
    if (!waSeen && !reduced) {
      setTimeout(function () {
        if (document.documentElement.classList.contains('menu-open')) return;
        waFloat.classList.add('show-bubble');
        try { sessionStorage.setItem('globiraWaHint', '1'); } catch (e) {}
        setTimeout(function () { waFloat.classList.remove('show-bubble'); }, 7000);
      }, 9000);
    }
  }

  /* ---------- certificates ---------- */
  var certCfg = cfg.certificates || {};
  qa('[data-cert]').forEach(function (card) {
    var c = certCfg[card.getAttribute('data-cert')] || {};
    var no = q('[data-cert-no]', card);
    if (no && c.number) no.textContent = c.number;
    var validRow = q('[data-cert-valid-row]', card);
    if (validRow && c.valid) { q('[data-cert-valid]', card).textContent = c.valid; validRow.hidden = false; }
    var view = q('[data-cert-view]', card);
    if (view && c.file) { view.href = c.file; view.hidden = false; }
    var seal = q('.cert-seal', card);
    if (seal && c.logo) {
      var img = new Image();
      img.alt = card.querySelector('h3').textContent + ' logo';
      img.onload = function () { seal.insertBefore(img, seal.firstChild); seal.classList.add('has-logo'); };
      img.src = c.logo;
    }
  });

  /* ---------- gallery ---------- */
  var galGrid = q('#galGrid'), galItems = cfg.gallery || [];
  if (galGrid && galItems.length) {
    var gBase = 'assets/gallery/', gPage = window.innerWidth < 640 ? 8 : 12;
    var gFilter = 'all', gShown = 0, gList = [];
    var gMoreWrap = q('.gal-more'), gMore = q('#galMore');
    var catsOf = function (it) { return (it.cat || '').split(/\s+/).concat(it.type === 'video' ? ['video'] : []); };
    var thumbOf = function (it) { return gBase + (it.type === 'video' ? (it.poster || '') : (it.thumb || it.src.replace(/\.(\w+)$/, '-thumb.$1'))); };
    qa('.gchip').forEach(function (ch) {
      var f = ch.getAttribute('data-filter');
      var n = f === 'all' ? galItems.length : galItems.filter(function (it) { return catsOf(it).indexOf(f) > -1; }).length;
      q('i', ch).textContent = n;
      ch.hidden = !n;
      ch.addEventListener('click', function () {
        if (gFilter === f) return;
        gFilter = f;
        qa('.gchip').forEach(function (c) { var on = c === ch; c.classList.toggle('is-on', on); c.setAttribute('aria-selected', on ? 'true' : 'false'); });
        galGrid.textContent = ''; gShown = 0; addItems();
      });
    });
    var refreshSoon = (function () { var t; return function () { clearTimeout(t); t = setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 250); }; })();
    var addItems = function () {
      gList = galItems.filter(function (it) { return gFilter === 'all' || catsOf(it).indexOf(gFilter) > -1; });
      var start = gShown, end = Math.min(gList.length, gShown + gPage), fresh = [];
      for (var i = start; i < end; i++) {
        (function (idx, it) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'gitem' + (it.type === 'video' ? ' is-video' : '');
          b.setAttribute('aria-label', (it.type === 'video' ? 'Play video: ' : 'Open photo: ') + it.caption);
          var img = new Image();
          img.loading = 'lazy'; img.decoding = 'async'; img.alt = it.caption || '';
          if (it.w && it.h) { img.width = it.w; img.height = it.h; }
          img.onload = function () { b.classList.add('loaded'); };   /* size is reserved (w/h), so no re-measure needed */
          img.src = thumbOf(it);
          b.appendChild(img);
          var cap = document.createElement('span'); cap.className = 'gcap'; cap.textContent = it.caption || ''; b.appendChild(cap);
          if (it.type === 'video') { var pl = document.createElement('span'); pl.className = 'gplay'; pl.setAttribute('aria-hidden', 'true'); pl.textContent = '▶'; b.appendChild(pl); }
          b.addEventListener('click', function () { openLb(idx); });
          galGrid.appendChild(b); fresh.push(b);
        })(i, gList[i]);
      }
      gShown = end;
      gMoreWrap.hidden = gShown >= gList.length;
      gMore.querySelector('span').textContent = 'Load more photos (' + (gList.length - gShown) + ')';
      if (hasGSAP && !reduced && fresh.length) gsap.from(fresh, { y: 40, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
      refreshSoon();
    };
    gMore.addEventListener('click', addItems);
    addItems();

    /* lightbox */
    var lb = q('#lightbox'), lbMedia = q('.lb-media', lb), lbCap = q('.lb-cap', lb), lbCount = q('.lb-count', lb);
    var lbIdx = 0, lbLast = null;
    var lbShow = function (i) {
      lbIdx = (i + gList.length) % gList.length;
      var it = gList[lbIdx];
      lbMedia.textContent = '';
      if (it.type === 'video') {
        var v = document.createElement('video');
        v.src = gBase + it.src; v.controls = true; v.playsInline = true; v.preload = 'metadata';
        if (it.poster) v.poster = gBase + it.poster;
        lbMedia.appendChild(v);
      } else {
        var im = new Image(); im.alt = it.caption || ''; im.src = gBase + it.src; lbMedia.appendChild(im);
      }
      lbCap.textContent = it.caption || '';
      lbCount.textContent = (lbIdx + 1) + ' / ' + gList.length;
      [1, -1].forEach(function (d) { var n = gList[(lbIdx + d + gList.length) % gList.length]; if (n.type !== 'video') { var pre = new Image(); pre.src = gBase + n.src; } });
    };
    var openLb = function (i) {
      lbLast = document.activeElement;
      lb.hidden = false;
      document.documentElement.classList.add('lb-open');
      document.body.style.overflow = 'hidden';
      lbShow(i);
      requestAnimationFrame(function () { lb.classList.add('open'); });
      q('.lb-close', lb).focus();
    };
    var closeLb = function () {
      lb.classList.remove('open');
      var v = q('video', lbMedia); if (v) v.pause();
      document.documentElement.classList.remove('lb-open');
      document.body.style.overflow = '';
      setTimeout(function () { lb.hidden = true; lbMedia.textContent = ''; }, 300);
      if (lbLast) lbLast.focus();
    };
    q('.lb-close', lb).addEventListener('click', closeLb);
    q('.lb-prev', lb).addEventListener('click', function () { lbShow(lbIdx - 1); });
    q('.lb-next', lb).addEventListener('click', function () { lbShow(lbIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbMedia || e.target.classList.contains('lb-stage')) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      else if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
      else if (e.key === 'Tab') {
        var f = qa('button, video', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- availability calendar ---------- */
  var tbl = q('#seasonTable');
  if (tbl && cfg.seasons) {
    var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var html = '<div class="sh" role="columnheader"></div>';
    M.forEach(function (m) { html += '<div class="sh" role="columnheader"><span class="m3">' + m + '</span></div>'; });
    cfg.seasons.forEach(function (s) {
      html += '<div class="sl" role="rowheader" style="--c:' + s.color + '"><i></i>' + s.product + ' <small>' + s.origin + '</small></div>';
      for (var i = 0; i < 12; i++) {
        var v = s.months.charAt(i) || '0';
        var label = M[i] + ': ' + (v === '2' ? 'peak' : v === '1' ? 'available' : 'not available');
        html += '<div class="sc v' + v + '" role="cell" aria-label="' + label + '" style="--c:' + s.color + '"></div>';
      }
    });
    tbl.innerHTML = html;
    if (window.innerWidth < 640) qa('.m3', tbl).forEach(function (el) { el.textContent = el.textContent.charAt(0); });
  }

  /* ---------- split words ---------- */
  function splitWords(el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    el.textContent = '';
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
          w.appendChild(i); el.appendChild(w);
        });
      } else if (n.nodeType === 1) { splitWords(n); el.appendChild(n); }
    });
  }
  qa('[data-split]').forEach(splitWords);

  var statement = q('[data-statement]');
  if (statement) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map(function (w) { return '<span class="sw">' + w + '</span>'; }).join(' ');
  }

  /* ---------- preloader ---------- */
  var pre = q('.preloader');
  var counter = q('#preCount'), bar = q('.pre-bar i');
  var loaded = document.readyState === 'complete';
  window.addEventListener('load', function () { loaded = true; });
  setTimeout(function () { loaded = true; }, 2500);
  document.body.classList.add('is-loading');
  var p = 0, t0 = performance.now();

  var last = t0;
  function tick(now) {
    var el = now - t0, dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (loaded) p = Math.min(100, Math.max(p, el / 13) + dt * 140);
    else p = Math.min(88, el / 16);
    if (counter) counter.textContent = Math.round(p);
    if (bar) bar.style.width = p + '%';
    if (p < 100 || el < 900) requestAnimationFrame(tick); else finishLoad();
  }
  requestAnimationFrame(tick);

  function finishLoad() {
    document.body.classList.remove('is-loading');
    if (!hasGSAP || reduced) {
      if (pre) pre.style.display = 'none';
      qa('.hero-title .line > span').forEach(function (s) { s.style.transform = 'none'; });
      if (window.GlobiraGlobe) window.GlobiraGlobe.intro();
      return;
    }
    var tl = gsap.timeline();
    tl.to('.pre-word span', { yPercent: -110, stagger: 0.03, duration: 0.5, ease: 'power3.in' })
      .to('.pre-mark, .pre-bar, .pre-count', { opacity: 0, duration: 0.3 }, '<')
      .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.1')
      .set(pre, { display: 'none' })
      .add(function () { if (window.GlobiraGlobe) window.GlobiraGlobe.intro(); }, '-=0.6')
      .to('.hero-title .line > span', { y: 0, yPercent: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out' }, '-=0.55')
      .from('.hero-eyebrow, .hero-sub, .hero-cta > *', { y: 30, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, '-=0.9')
      .from('.nav', { opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=1')
      .from('.hero-legend, .scroll-cue', { opacity: 0, duration: 1 }, '-=0.6');
  }

  /* ---------- cursor ---------- */
  if (finePointer && !reduced) {
    var ring = q('.cursor'), dot = q('.cursor-dot'), lbl = q('.cursor-label');
    var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, shown = false, ringRunning = false;
    var ringLoop = function () {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (Math.abs(mx - cx) + Math.abs(my - cy) > 0.3) requestAnimationFrame(ringLoop); else ringRunning = false;   /* sleep when the mouse is still */
    };
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; cx = mx; cy = my; document.body.classList.add('has-cursor'); }
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (!ringRunning) { ringRunning = true; requestAnimationFrame(ringLoop); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { document.body.classList.remove('has-cursor'); shown = false; });
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      var globe = t.closest && t.closest('.globe-wrap');
      var hov = t.closest && t.closest('a, button, input, select, textarea, [data-tilt]');
      var gitem = t.closest && t.closest('.gitem');
      ring.classList.toggle('is-label', !!globe || !!gitem);
      ring.classList.toggle('is-hover', !globe && !gitem && !!hov);
      lbl.textContent = globe ? 'Drag' : gitem ? 'View' : '';
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer && hasGSAP && !reduced) {
    qa('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }); });
    });
  }

  /* ---------- 3D tilt cards ---------- */
  if (finePointer && !reduced) {
    qa('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointerenter', function () { card.classList.add('tilting'); });
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        card.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('tilting');
        card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- nav & menu ---------- */
  var nav = q('#nav'), burger = q('.burger'), root = document.documentElement;
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    q('.mobile-menu').setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  qa('.mobile-menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  var lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hidden', y > lastY && y > 600 && !root.classList.contains('menu-open'));
    lastY = y;
  }, { passive: true });

  var links = qa('.nav-links a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    qa('main section[id]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- quote form ---------- */
  var form = q('#quoteForm'), note = q('#formNote'), wa = q('#waBtn');
  function formText() {
    var d = new FormData(form);
    return 'Name: ' + (d.get('name') || '') + '\nCompany: ' + (d.get('company') || '') + '\nEmail: ' + (d.get('email') || '') +
      '\nPhone: ' + (d.get('phone') || '') + '\nInterested in: ' + (d.get('interest') || '') + '\n\n' + (d.get('message') || '');
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = qa('[required]', form).filter(function (f) { var ok = f.checkValidity(); f.classList.toggle('invalid', !ok); return !ok; });
      if (bad.length) { note.style.color = '#ff8a8a'; note.textContent = 'Please fill in the highlighted fields.'; bad[0].focus(); return; }
      var d = new FormData(form);
      var subject = 'Website enquiry: ' + d.get('interest') + ' from ' + d.get('name');
      d.set('subject', subject);
      var btn = q('button[type="submit"]', form);
      var openMail = function () {
        window.location.href = 'mailto:' + (contact.email || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(formText());
        note.style.color = ''; note.textContent = 'Opening your email app to send the enquiry. You can also write to ' + (contact.email || '') + '.';
      };
      btn.disabled = true; note.style.color = ''; note.textContent = 'Sending your enquiry…';
      var sent = window.fetch ? fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d).toString() }) : Promise.reject();
      sent.then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        note.textContent = 'Thank you! Your enquiry has been sent. We usually reply within one business day.';
      }).catch(openMail).then(function () { btn.disabled = false; });
    });
    qa('input, textarea', form).forEach(function (f) { f.addEventListener('input', function () { f.classList.remove('invalid'); }); });
  }
  qa('[data-enquire]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!form) return;
      form.interest.value = 'Fresh fruit (import)';
      if (!form.message.value) form.message.value = 'Enquiry: ' + btn.getAttribute('data-enquire') + '\nQuantity: \nDestination port: \nPacking / size preference: ';
    });
  });
  if (wa) {
    var setWa = function () {
      var msg = form && form.name.value ? formText() : 'Hello Globira, I would like to know more about your products.';
      wa.href = 'https://wa.me/' + (contact.whatsapp || '') + '?text=' + encodeURIComponent(msg);
    };
    setWa();
    wa.addEventListener('pointerdown', setWa);
    wa.addEventListener('click', setWa);
  }

  /* =========================================================
     SCROLL CHOREOGRAPHY
     ========================================================= */
  if (!hasGSAP || reduced) {
    var lt = q('#litres'); if (lt) lt.textContent = '75';
    qa('[data-count]').forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
    return;
  }

  /* split headings */
  qa('[data-split]').forEach(function (el) {
    gsap.from(qa('.wi', el), { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.045, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
  });

  /* generic reveals, batched for grid stagger */
  gsap.set('[data-reveal]', { opacity: 0, y: 50 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', overwrite: true }); }
  });

  /* statement word fill */
  if (statement) {
    gsap.to(qa('.sw', statement), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  }

  /* counters */
  qa('[data-count]').forEach(function (el) {
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: function () { gsap.to(o, { v: to, duration: 2.2, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v) + suf; } }); }
    });
  });

  /* hero parallax out */
  gsap.matchMedia().add('(min-width: 961px)', function () {
    gsap.to('.hero-content', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.globe-wrap', { yPercent: 18, scale: 0.86, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  gsap.to('.orb-1', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* marquee: skew with scroll velocity */
  var groups = qa('.marquee-group'), sk = { v: 0 };
  ScrollTrigger.create({
    onUpdate: function (self) {
      var v = gsap.utils.clamp(-14, 14, self.getVelocity() / -260);
      if (Math.abs(v) > Math.abs(sk.v)) {
        sk.v = v;
        gsap.to(sk, { v: 0, duration: 0.9, ease: 'power3.out', overwrite: true, onUpdate: function () { groups.forEach(function (g) { g.style.transform = 'skewX(' + sk.v + 'deg)'; }); } });
      }
    }
  });

  var mm = gsap.matchMedia();

  /* cocopeat block: pinned on desktop, scrubbed on mobile */
  var block = q('#cocoBlock');
  if (block) {
    var steps = qa('.bstep'), litres = q('#litres'), lo = { l: 0 };
    function stepFor(pr) {
      var i = pr < 0.31 ? 0 : pr < 0.62 ? 1 : 2;
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    }
    function buildBlock(st, grow) {
      var tl = gsap.timeline({ scrollTrigger: st, onUpdate: function () { stepFor(tl.progress()); } });
      tl.to(block, { '--ry': '18deg', duration: 1, ease: 'none' })
        .to('.drops', { opacity: 1, duration: 0.15 }, 0.85)
        .to('.block .wet', { opacity: 1, duration: 0.9 }, 1.0)
        .to(block, { '--ry': '52deg', duration: 1, ease: 'none' }, 1.0)
        .to('.drops', { opacity: 0, duration: 0.15 }, 2.0)
        .to(block, { '--h': grow, '--ry': '92deg', duration: 1.2, ease: 'power1.inOut' }, 2.0)
        .to('.block .fluff', { opacity: 1, duration: 1 }, 2.0)
        .to('.block .wet', { opacity: 0.2, duration: 1 }, 2.1)
        .to('.stamp', { opacity: 0, duration: 0.4 }, 2.0)
        .to('.block-shadow', { scaleX: 1.2, scaleY: 1.3, duration: 1.2 }, 2.0)
        .to(lo, { l: 75, duration: 1.2, ease: 'power1.inOut', onUpdate: function () { litres.textContent = Math.round(lo.l); } }, 2.0);
      return tl;
    }
    mm.add('(min-width: 961px)', function () {
      buildBlock({ trigger: '.block-scene', start: 'top top', end: '+=220%', pin: true, scrub: 0.8 }, '250px');
    });
    mm.add('(max-width: 960px)', function () {
      buildBlock({ trigger: '.block-stage', start: 'top 75%', end: 'bottom 20%', scrub: 0.8 }, '200px');
    });
  }

  /* fruit hero: cinematic clip-path open */
  gsap.fromTo('.fruit-copy', { scale: 0.92, opacity: 0.4 }, {
    scale: 1, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: '.fruit-hero', start: 'top bottom', end: 'top 15%', scrub: true }
  });

  /* season calendar bars */
  gsap.from('.season-table .sc', { scaleX: 0, transformOrigin: 'left center', duration: 0.6, ease: 'power2.out', stagger: { each: 0.008 }, scrollTrigger: { trigger: '.season-table', start: 'top 85%' } });

  /* process: horizontal pinned scroll on desktop */
  mm.add('(min-width: 961px)', function () {
    var track = q('.process-track'), fill = q('.pp-fill'), ship = q('.pp-ship');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: '.process', start: 'top top', end: function () { return '+=' + dist(); },
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: function (s) {
          fill.style.width = (s.progress * 100) + '%';
          ship.style.left = 'calc(32px + (100% - 64px) * ' + s.progress.toFixed(4) + ')';
        }
      }
    });
    gsap.from('.pstep', { y: 80, opacity: 0, rotateY: -20, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.process', start: 'top 70%' } });
  });
  mm.add('(max-width: 960px)', function () {
    qa('.pstep').forEach(function (el) {
      gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
  });

  /* footer word parallax */
  gsap.from('.footer-big', { yPercent: 50, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'top 30%', scrub: true } });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
