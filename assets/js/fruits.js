/* =========================================================
   GLOBIRA: 3D floating fruit & pulses scene (Three.js r128)
   All fruit is procedural: no image files needed.
   ========================================================= */
(function () {
  'use strict';
  var canvas = document.getElementById('fruits');
  if (!canvas || !window.THREE) return;
  function boot() {
  var T = THREE;
  var host = canvas.parentElement;
  var tip = host.querySelector('.fruit-tip');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: (window.devicePixelRatio || 1) < 2, alpha: true }); }
  catch (e) { host.classList.add('no-webgl'); return; }
  var lowPower = (navigator.hardwareConcurrency || 8) <= 4 || window.innerWidth < 760;
  var DPR = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.25);
  renderer.setPixelRatio(DPR);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  /* hex colours are sRGB; convert to linear for correct, saturated output */
  function C(hex) { return new T.Color(hex).convertSRGBToLinear(); }

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  scene.add(new T.HemisphereLight(0xfff4e0, 0x0b2a1d, 0.75));
  var key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(5, 6, 8); scene.add(key);
  var rim = new T.DirectionalLight(0x5be49b, 1.1); rim.position.set(-6, -2, -5); scene.add(rim);
  var warm = new T.PointLight(0xffb547, 1.1, 30); warm.position.set(-4, 3, 4); scene.add(warm);

  /* ---------- canvas texture helpers ---------- */
  function cv(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var tex = new T.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }
  function colorTex(tex) { tex.encoding = T.sRGBEncoding; return tex; }

  var dimpleBump = cv(512, 256, function (g, w, h) {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 5200; i++) {
      var x = Math.random() * w, y = Math.random() * h, r = 1 + Math.random() * 2.2;
      g.fillStyle = 'rgba(40,40,40,' + (0.25 + Math.random() * 0.35) + ')';
      g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    }
  });
  var fuzzBump = cv(512, 256, function (g, w, h) {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 26000; i++) {
      var v = Math.floor(Math.random() * 255);
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.5)';
      g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }
  });
  function appleSkin(base, streak, blush) {
    return colorTex(cv(512, 256, function (g, w, h) {
      var grd = g.createLinearGradient(0, h, 0, 0);
      grd.addColorStop(0, blush); grd.addColorStop(0.35, base); grd.addColorStop(1, base);
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 220; i++) {
        var x = Math.random() * w;
        g.strokeStyle = streak; g.globalAlpha = 0.08 + Math.random() * 0.18;
        g.lineWidth = 1 + Math.random() * 5;
        g.beginPath(); g.moveTo(x, h * (0.1 + Math.random() * 0.3)); g.lineTo(x + (Math.random() - 0.5) * 10, h); g.stroke();
      }
      g.globalAlpha = 1;
      for (var j = 0; j < 500; j++) {
        g.fillStyle = 'rgba(255,240,200,' + (0.12 + Math.random() * 0.2) + ')';
        g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random(), 0, 6.283); g.fill();
      }
    }));
  }

  function orangeFace() {
    return colorTex(cv(512, 512, function (g, w) {
      var c = w / 2;
      g.fillStyle = '#ff8a1c'; g.beginPath(); g.arc(c, c, c, 0, 6.283); g.fill();
      g.fillStyle = '#fff1d2'; g.beginPath(); g.arc(c, c, c * 0.92, 0, 6.283); g.fill();
      var n = 11;
      for (var i = 0; i < n; i++) {
        var a0 = (i / n) * 6.283 + 0.03, a1 = ((i + 1) / n) * 6.283 - 0.03;
        var grd = g.createRadialGradient(c, c, c * 0.08, c, c, c * 0.88);
        grd.addColorStop(0, '#ffc25a'); grd.addColorStop(1, '#ff7b00');
        g.fillStyle = grd;
        g.beginPath(); g.moveTo(c + Math.cos((a0 + a1) / 2) * c * 0.1, c + Math.sin((a0 + a1) / 2) * c * 0.1);
        g.arc(c, c, c * 0.86, a0, a1); g.closePath(); g.fill();
        for (var k = 0; k < 40; k++) {
          var a = a0 + Math.random() * (a1 - a0), r = c * (0.18 + Math.random() * 0.62);
          g.strokeStyle = 'rgba(255,230,160,0.35)'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
          g.lineTo(c + Math.cos(a) * (r + 14), c + Math.sin(a) * (r + 14)); g.stroke();
        }
      }
      g.fillStyle = '#fff1d2'; g.beginPath(); g.arc(c, c, c * 0.08, 0, 6.283); g.fill();
    }));
  }
  function kiwiFace() {
    return colorTex(cv(512, 512, function (g, w) {
      var c = w / 2;
      g.fillStyle = '#6b5326'; g.beginPath(); g.arc(c, c, c, 0, 6.283); g.fill();
      var grd = g.createRadialGradient(c, c, c * 0.1, c, c, c * 0.96);
      grd.addColorStop(0, '#d8ef8a'); grd.addColorStop(0.35, '#9fd23c'); grd.addColorStop(1, '#5e9a1c');
      g.fillStyle = grd; g.beginPath(); g.arc(c, c, c * 0.95, 0, 6.283); g.fill();
      for (var i = 0; i < 70; i++) {
        var a = Math.random() * 6.283;
        g.strokeStyle = 'rgba(230,255,190,0.25)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.3, c + Math.sin(a) * c * 0.3);
        g.lineTo(c + Math.cos(a) * c * 0.9, c + Math.sin(a) * c * 0.9); g.stroke();
      }
      g.fillStyle = '#f4f2cf'; g.beginPath(); g.ellipse(c, c, c * 0.22, c * 0.18, 0, 0, 6.283); g.fill();
      for (var s = 0; s < 110; s++) {
        var aa = Math.random() * 6.283, rr = c * (0.25 + Math.random() * 0.13);
        g.save(); g.translate(c + Math.cos(aa) * rr, c + Math.sin(aa) * rr); g.rotate(aa);
        g.fillStyle = '#141008'; g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, 6.283); g.fill(); g.restore();
      }
    }));
  }
  function dragonFace() {
    return colorTex(cv(512, 512, function (g, w) {
      var c = w / 2;
      g.fillStyle = '#e5207a'; g.beginPath(); g.arc(c, c, c, 0, 6.283); g.fill();
      g.fillStyle = '#ff6fae'; g.beginPath(); g.arc(c, c, c * 0.95, 0, 6.283); g.fill();
      var grd = g.createRadialGradient(c, c, 0, c, c, c * 0.92);
      grd.addColorStop(0, '#fffdf8'); grd.addColorStop(1, '#f3ece6');
      g.fillStyle = grd; g.beginPath(); g.arc(c, c, c * 0.91, 0, 6.283); g.fill();
      for (var s = 0; s < 900; s++) {
        var a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * c * 0.86;
        g.fillStyle = '#121212';
        g.beginPath(); g.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, 2.6, 1.8, a, 0, 6.283); g.fill();
      }
    }));
  }

  /* ---------- fruit builders ---------- */
  var leafShape = new T.Shape();
  leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.28, 0.3, 0, 0.75); leafShape.quadraticCurveTo(-0.28, 0.3, 0, 0);
  var leafMat = new T.MeshStandardMaterial({ color: C(0x3f9b3a), roughness: 0.5, side: T.DoubleSide });
  var stemMat = new T.MeshStandardMaterial({ color: C(0x5a3a1c), roughness: 0.8 });

  function leaf(scale) {
    var m = new T.Mesh(new T.ShapeGeometry(leafShape, 12), leafMat);
    m.scale.setScalar(scale || 1);
    return m;
  }

  function orange(color) {
    var g = new T.Group();
    var body = new T.Mesh(new T.SphereGeometry(1, 40, 30), new T.MeshStandardMaterial({ color: C(color || 0xff8a1c), roughness: 0.5, bumpMap: dimpleBump, bumpScale: 0.025 }));
    g.add(body);
    var cap = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 0.08, 10), new T.MeshStandardMaterial({ color: C(0x4d6b1f), roughness: 0.7 }));
    cap.position.y = 0.99; g.add(cap);
    var l = leaf(0.7); l.position.set(0.02, 1.0, 0); l.rotation.set(0.2, 0.4, -0.9); g.add(l);
    return g;
  }
  function lemon() {
    var g = orange(0xffd23f);
    g.children[0].scale.set(0.82, 1.08, 0.82);
    var tipM = new T.Mesh(new T.SphereGeometry(0.16, 16, 12), g.children[0].material);
    tipM.position.y = -1.08; tipM.scale.set(1, 0.8, 1); g.add(tipM);
    g.children[1].position.y = 1.07; g.children[2].position.y = 1.08;
    return g;
  }
  function apple(tex) {
    var g = new T.Group();
    var prof = [[0.0, -0.78], [0.18, -0.86], [0.42, -0.9], [0.7, -0.75], [0.92, -0.42], [1.0, -0.02], [0.97, 0.36], [0.82, 0.68], [0.55, 0.86], [0.28, 0.84], [0.1, 0.7], [0.0, 0.62]];
    var spline = new T.SplineCurve(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }));
    var pts = spline.getPoints(64);
    pts[0].x = 0; pts[pts.length - 1].x = 0;
    var body = new T.Mesh(new T.LatheGeometry(pts, 44), new T.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.02 }));
    g.add(body);
    var stem = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 0.42, 8), stemMat);
    stem.position.set(0.03, 0.78, 0); stem.rotation.z = -0.18; g.add(stem);
    var l = leaf(0.8); l.position.set(0.06, 0.92, 0); l.rotation.set(0.3, 0.6, -1.1); g.add(l);
    return g;
  }
  function kiwi() {
    var g = new T.Group();
    var body = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.MeshStandardMaterial({ color: C(0x7a5430), roughness: 1, bumpMap: fuzzBump, bumpScale: 0.04 }));
    body.scale.set(1, 0.82, 0.82);
    g.add(body);
    return g;
  }
  function half(skinMat, faceTex, sx) {
    var g = new T.Group();
    var inner = new T.Group();
    var shell = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), skinMat);
    var face = new T.Mesh(new T.CircleGeometry(0.995, 44), new T.MeshStandardMaterial({ map: faceTex, roughness: 0.42 }));
    face.rotation.x = Math.PI / 2;
    face.position.y = 0.001;
    inner.add(shell); inner.add(face);
    inner.rotation.x = -Math.PI / 2;
    if (sx) inner.scale.set(sx[0], sx[1], sx[2]);
    g.add(inner);
    return g;
  }
  function dragon() {
    var g = new T.Group();
    var skin = new T.MeshStandardMaterial({ color: C(0xe0186f), roughness: 0.4 });
    var body = new T.Mesh(new T.SphereGeometry(1, 40, 28), skin);
    body.scale.set(0.92, 1.15, 0.92);
    g.add(body);
    var coneGeo = new T.ConeGeometry(0.26, 0.6, 8, 3);
    var cols = [], pa = coneGeo.attributes.position;
    var cPink = C(0xe0186f), cGreen = C(0x8cc63f), tmpc = new T.Color();
    for (var i = 0; i < pa.count; i++) {
      var k = (pa.getY(i) + 0.31) / 0.62;
      tmpc.copy(cPink).lerp(cGreen, Math.pow(Math.max(0, k), 2.2));
      cols.push(tmpc.r, tmpc.g, tmpc.b);
    }
    coneGeo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    var bractMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
    var Y = new T.Vector3(0, 1, 0);
    var rows = [[0.55, 5], [0.95, 6], [1.35, 6], [1.8, 6], [2.25, 5]];
    rows.forEach(function (row, ri) {
      for (var j = 0; j < row[1]; j++) {
        var th = row[0], ph = (j / row[1]) * Math.PI * 2 + ri * 0.55;
        var p = new T.Vector3(Math.sin(th) * Math.cos(ph) * 0.92, Math.cos(th) * 1.15, Math.sin(th) * Math.sin(ph) * 0.92);
        var n = p.clone().normalize();
        var tan = Y.clone().sub(n.clone().multiplyScalar(n.dot(Y))).normalize();
        var dir = tan.multiplyScalar(Math.cos(0.38)).add(n.clone().multiplyScalar(Math.sin(0.38))).normalize();
        var b = new T.Mesh(coneGeo, bractMat);
        b.scale.set(1, 1, 0.22);
        b.quaternion.setFromUnitVectors(Y, dir);
        b.position.copy(p).add(dir.clone().multiplyScalar(0.16));
        g.add(b);
      }
    });
    return g;
  }

  /* ---------- assemble ---------- */
  var redApple = appleSkin('#c8102e', '#7a0716', '#e8a33a');
  var greenApple = appleSkin('#9ccc3c', '#6b9a1e', '#d8e27a');
  var orangeSkin = new T.MeshStandardMaterial({ color: C(0xff8a1c), roughness: 0.55, bumpMap: dimpleBump, bumpScale: 0.025, side: T.DoubleSide });
  var kiwiSkin = new T.MeshStandardMaterial({ color: C(0x7a5430), roughness: 1, bumpMap: fuzzBump, bumpScale: 0.04, side: T.DoubleSide });
  var dragonSkin = new T.MeshStandardMaterial({ color: C(0xe0186f), roughness: 0.42, side: T.DoubleSide });

  var defs = [
    { name: 'Valencia Orange', from: 'Egypt', make: function () { return orange(); },                           d: [-4.4, 1.0, 0, 0.88],   m: [-1.2, 0.62, 0, 0.6] },
    { name: 'Citrus', from: 'Egypt · South Africa', half: true, make: function () { return half(orangeSkin, orangeFace()); },   d: [-3.7, -2.15, 1, 0.68], m: [1.25, -0.62, 0.5, 0.55] },
    { name: 'Kiwi',   from: 'Iran',                 make: function () { return kiwi(); },                            d: [-5.6, -0.9, -1.5, 0.6], m: [-1.3, -0.62, -1, 0.5] },
    { name: 'Lemon',  from: 'South Africa',         make: function () { return lemon(); },                           d: [-5.5, 2.75, -1.5, 0.48], m: [-0.55, 0.88, -1, 0.42] },
    { name: 'Apple',  from: 'Iran · South Africa',  make: function () { return apple(redApple); },                   d: [4.4, 1.1, 0, 0.9],     m: [1.2, 0.62, 0, 0.6] },
    { name: 'Green Apple', from: 'South Africa',    make: function () { return apple(greenApple); },                 d: [5.9, 2.9, -1.5, 0.52], m: [0.65, 0.88, -1, 0.42] },
    { name: 'Dragon Fruit', from: 'Vietnam',        make: function () { return dragon(); },                          d: [5.0, -0.95, -0.8, 0.78], m: [0, -0.66, 0, 0.58] },
    { name: 'Kiwi',   from: 'Iran',                 half: true, make: function () { return half(kiwiSkin, kiwiFace(), [1, 0.82, 0.82]); }, d: [3.8, -2.25, 1, 0.66], m: [0.7, -0.88, 0, 0.45] },
    { name: 'Dragon Fruit', from: 'Vietnam',        half: true, make: function () { return half(dragonSkin, dragonFace(), [0.92, 1, 1.15]); }, d: [-1.8, -2.85, -0.5, 0.5], m: [-0.7, -0.88, 0, 0.45] }
  ];

  var world = new T.Group(); scene.add(world);
  var fruits = defs.map(function (d, i) {
    var g = d.make();
    var holder = new T.Group();
    holder.add(g);
    holder.userData = { def: d, phase: Math.random() * 6.28, spin: (Math.random() * 0.4 + 0.2) * (i % 2 ? 1 : -1), hover: 0, base: new T.Vector3(), s: 1 };
    g.rotation.set(Math.random() * 0.6 - 0.3, Math.random() * 6, Math.random() * 0.4 - 0.2);
    if (d.half) { g.rotation.set(0.15, -0.3 + Math.random() * 0.3, 0.1); holder.userData.baseRy = g.rotation.y; }
    world.add(holder);
    return holder;
  });

  /* ---------- pulses (instanced) ---------- */
  var pulseDefs = [
    { color: 0xd2a868, s: [0.11, 0.105, 0.115], n: 22, rough: 0.7 },   // chickpea
    { color: 0xa87f45, s: [0.085, 0.08, 0.085], n: 18, rough: 0.6 },   // pigeon pea
    { color: 0x5f9a2e, s: [0.075, 0.055, 0.055], n: 24, rough: 0.45 }, // moong
    { color: 0x1d1b19, s: [0.068, 0.05, 0.05], n: 22, rough: 0.4 },    // urad
    { color: 0x6e1622, s: [0.14, 0.07, 0.075], n: 14, rough: 0.35 }    // kidney bean
  ];
  var pulseSets = [];
  var dummy = new T.Object3D();
  pulseDefs.forEach(function (p) {
    var mesh = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: C(p.color), roughness: p.rough }), p.n);
    pulseSets.push({ mesh: mesh, data: [], s: p.s, n: p.n });
    world.add(mesh);
  });
  /* scatter pulses so they never sit behind the headline text */
  function seedPulses() {
    var tanH = Math.tan(camera.fov * Math.PI / 360), asp = camera.aspect;
    pulseSets.forEach(function (ps) {
      ps.data.length = 0;
      for (var i = 0; i < ps.n; i++) {
        var px0, py0, pz0, clear, tries = 0;
        do {
          pz0 = -4 + Math.random() * 4.5;
          var hh = (10 - pz0) * tanH, hw = hh * asp;
          px0 = (Math.random() * 2 - 1) * hw;
          py0 = (Math.random() * 2 - 1) * hh * (mobile ? 1 : 1.25);
          clear = mobile ? Math.abs(py0) / hh > 0.5 : Math.abs(px0) / hw > 0.5;
        } while (!clear && ++tries < 40);
        ps.data.push({
          x: px0, y: py0, z: pz0,
          rx: Math.random() * 6, ry: Math.random() * 6, vr: (Math.random() - 0.5) * 1.2,
          vy: mobile ? 0 : 0.08 + Math.random() * 0.18, k: 0.8 + Math.random() * 0.5
        });
      }
    });
  }

  /* ---------- layout ---------- */
  var W = 1, H = 1, mobile = null;
  function layout() {
    var r = host.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    var was = mobile;
    mobile = camera.aspect < 0.95;
    camera.fov = mobile ? 2 * Math.atan(2.15 / (10 * camera.aspect)) * 180 / Math.PI : 35;
    camera.updateProjectionMatrix();
    var halfH = 10 * Math.tan(camera.fov * Math.PI / 360);
    var f = Math.min(1.15, camera.aspect / 1.78);
    fruits.forEach(function (h) {
      var d = h.userData.def;
      if (mobile) { h.userData.base.set(d.m[0], d.m[1] * halfH, d.m[2]); h.userData.s = d.m[3]; }
      else { h.userData.base.set(d.d[0] * f, d.d[1], d.d[2]); h.userData.s = d.d[3] * Math.min(1, 0.75 + f * 0.25); }
    });
    if (was !== mobile) seedPulses();
  }
  window.addEventListener('resize', layout);
  layout();

  /* ---------- hover ---------- */
  var ray = new T.Raycaster(), ptr = new T.Vector2(-9, -9), mouse = { x: 0, y: 0, tx: 0, ty: 0 }, hovered = null, px = 0, py = 0, ptrDirty = false;
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    px = e.clientX - r.left; py = e.clientY - r.top;
    ptr.x = (px / r.width) * 2 - 1; ptr.y = -(py / r.height) * 2 + 1;
    mouse.tx = ptr.x; mouse.ty = ptr.y; ptrDirty = true;
  });
  host.addEventListener('pointerleave', function () { ptr.set(-9, -9); mouse.tx = 0; mouse.ty = 0; ptrDirty = true; });
  /* scroll position read on scroll, not every frame */
  var hostTop = 0, hostH = 1;
  var measure = function () { var r = host.getBoundingClientRect(); hostTop = r.top; hostH = r.height; };
  window.addEventListener('scroll', measure, { passive: true }); window.addEventListener('resize', measure); measure();

  /* ---------- visibility & loop ---------- */
  var active = false, intro = reduced ? 1 : 0, introTarget = reduced ? 1 : 0, running = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      active = en[0].isIntersecting;
      if (active) { introTarget = 1; start(); }
    }, { threshold: 0.05 }).observe(host);
  } else { active = true; introTarget = 1; }

  var clock = new T.Clock(), t = 0, lastDraw = 0, lastScroll = 0, perf = { n: 0, sum: 0, last: 0, level: 0 };
  window.addEventListener('scroll', function () { lastScroll = performance.now(); }, { passive: true });
  function start() { if (!running) { running = true; clock.getDelta(); requestAnimationFrame(frame); } }
  function frame(now) {
    if (!active) { running = false; return; }
    now = now || performance.now();
    var gap = (now - lastScroll < 160 || perf.level >= 3) ? 30 : 12;                         /* ~30 fps while scrolling, 60 fps otherwise */
    if (now - lastDraw < gap) { requestAnimationFrame(frame); return; }   /* max ~60 fps */
    lastDraw = now;
    if (now - lastScroll < 160) perf.last = 0;                          /* adaptive quality, measured only when not scrolling */
    else {
      if (perf.last && t > 1.5) { var dd = now - perf.last; if (dd < 120) { perf.sum += dd; perf.n++; } }
      perf.last = now;
      if (perf.n >= 90) {
        var avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0;
        if (avg > 21 && perf.level < 3) { perf.level++; if (perf.level < 3) { DPR = perf.level === 1 ? Math.min(DPR, 1.1) : 1; renderer.setPixelRatio(DPR); layout(); } }
      }
    }
    var dt = Math.min(clock.getDelta(), 0.05); t += dt;
    intro += (introTarget - intro) * (1 - Math.exp(-dt * 2.2));

    var vh = window.innerHeight;
    var prog = Math.max(0, Math.min(1, (vh - hostTop) / (vh + hostH))); // 0..1 through viewport
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;

    world.rotation.y = mouse.x * 0.12;
    world.rotation.x = -mouse.y * 0.06;
    camera.position.x = mouse.x * 0.4; camera.position.y = mouse.y * 0.25;
    camera.lookAt(0, 0, 0);

    // hover detection
    var nh = hovered;
    if (ptrDirty || hovered) {
      ptrDirty = false;
      ray.setFromCamera(ptr, camera);
      var hit = ptr.x < -2 ? null : ray.intersectObjects(fruits, true)[0];
      nh = null;
      if (hit) { var o = hit.object; while (o && fruits.indexOf(o) < 0) o = o.parent; nh = o; }
    }
    if (nh !== hovered) {
      hovered = nh;
      host.classList.toggle('fruit-hover', !!hovered);
      if (tip) {
        if (hovered) { tip.innerHTML = '<b>' + hovered.userData.def.name + '</b><span>' + hovered.userData.def.from + '</span>'; tip.classList.add('on'); }
        else tip.classList.remove('on');
      }
    }
    if (tip && hovered) tip.style.transform = 'translate3d(' + (px + 18) + 'px,' + (py - 10) + 'px,0)';

    var spread = (prog - 0.5) * 1.2;
    fruits.forEach(function (h, i) {
      var u = h.userData;
      u.hover += ((h === hovered ? 1 : 0) - u.hover) * 0.12;
      var bob = reduced ? 0 : Math.sin(t * 0.9 + u.phase) * 0.14;
      var dir = u.base.x >= 0 ? 1 : -1;
      h.position.set(
        u.base.x + (mobile ? 0 : dir * Math.max(0, spread) * 0.8),
        u.base.y + bob + (1 - intro) * -3 * (i % 2 ? 1 : -1) - spread * 0.6,
        u.base.z
      );
      var sc = u.s * intro * (1 + u.hover * 0.14);
      h.scale.setScalar(Math.max(0.0001, sc));
      if (!reduced) {
        if (u.def.half) h.children[0].rotation.y = u.baseRy + Math.sin(t * 0.5 + u.phase) * 0.45 + u.hover * 0.3;
        else h.children[0].rotation.y += dt * u.spin * (1 + u.hover * 3);
      }
      h.rotation.z = Math.sin(t * 0.5 + u.phase) * 0.08;
    });

    pulseSets.forEach(function (ps) {
      for (var i = 0; i < ps.data.length; i++) {
        var p = ps.data[i];
        if (!reduced) { p.y += p.vy * dt; p.rx += p.vr * dt; p.ry += p.vr * dt * 0.7; }
        if (p.y > 4.6) p.y = -4.6;
        dummy.position.set(p.x, p.y - spread * 0.4, p.z);
        dummy.rotation.set(p.rx, p.ry, 0);
        dummy.scale.set(ps.s[0] * p.k * intro, ps.s[1] * p.k * intro, ps.s[2] * p.k * intro);
        dummy.updateMatrix();
        ps.mesh.setMatrixAt(i, dummy.matrix);
      }
      ps.mesh.instanceMatrix.needsUpdate = true;
    });

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  if (active) start();
  }
  if ('IntersectionObserver' in window) {
    var bootIO = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { bootIO.disconnect(); boot(); } }, { rootMargin: '900px 0px' });
    bootIO.observe(canvas.parentElement);
  } else boot();
})();
