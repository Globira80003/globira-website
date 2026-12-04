/* =========================================================
   GLOBIRA: Interactive 3D trade-route globe (Three.js r128)
   ========================================================= */
(function () {
  'use strict';
  var canvas = document.getElementById('globe');
  if (!canvas || !window.THREE) return;
  var T = THREE;
  var cfg = window.GLOBIRA_CONFIG || {};
  var wrap = canvas.parentElement;
  var labelBox = wrap.querySelector('.globe-labels');

  var renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: (window.devicePixelRatio || 1) < 2, alpha: true });
  } catch (e) { wrap.classList.add('no-webgl'); return; }

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* quality: cap resolution (Retina at full res is 4x the pixels) and lower it further on weak devices */
  var lowPower = (navigator.hardwareConcurrency || 8) <= 4 || window.innerWidth < 760;
  var DPR = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.5);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 0);

  var R = 100, D = Math.PI / 180;
  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(38, 1, 1, 4000);
  camera.position.set(0, 0, 330);

  var root = new T.Group();      // layout offset
  var tilt = new T.Group();      // x tilt
  var spin = new T.Group();      // y spin
  root.add(tilt); tilt.add(spin); scene.add(root);

  function ll(lat, lon, r) {
    r = r || R;
    var phi = (90 - lat) * D, th = (lon + 180) * D;
    return new T.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
  }

  /* ---------- land mask ---------- */
  var bin = '';
  try { bin = atob(window.GLOBIRA_LANDMASK || ''); } catch (e) {}
  function isLand(lat, lon) {
    if (!bin.length) return false;
    var x = Math.floor(lon + 180), y = Math.floor(90 - lat);
    x = ((x % 360) + 360) % 360; y = Math.min(179, Math.max(0, y));
    var i = y * 360 + x;
    return (bin.charCodeAt(i >> 3) >> (i & 7)) & 1;
  }

  /* ---------- core sphere (fresnel) ---------- */
  var core = new T.Mesh(
    new T.SphereGeometry(R * 0.992, 48, 48),
    new T.ShaderMaterial({
      uniforms: { cEdge: { value: new T.Color('#0f4a35') }, cMid: { value: new T.Color('#031009') } },
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 cEdge; uniform vec3 cMid; varying vec3 vN; void main(){ float f = pow(1.0 - max(dot(vN, vec3(0.0,0.0,1.0)), 0.0), 2.4); gl_FragColor = vec4(mix(cMid, cEdge, f), 1.0); }'
    })
  );
  spin.add(core);

  /* ---------- atmosphere ---------- */
  var atmo = new T.Mesh(
    new T.SphereGeometry(R * 1.2, 48, 48),
    new T.ShaderMaterial({
      side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { color: { value: new T.Color('#36d68e') } },
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 color; varying vec3 vN; void main(){ float d = -dot(vN, vec3(0.0,0.0,1.0)); float i = pow(smoothstep(0.0, 0.62, d), 3.0); gl_FragColor = vec4(color * i * 0.9, i); }'
    })
  );
  tilt.add(atmo);

  /* ---------- land dots ---------- */
  var isSmall = window.innerWidth < 760;
  var N = isSmall ? 11000 : 20000;
  var pos = [], rnd = [];
  var golden = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), th = golden * i;
    var x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    var lat = 90 - Math.acos(y) / D;
    var lon = Math.atan2(z, -x) / D - 180; if (lon < -180) lon += 360;
    if (isLand(lat, lon)) { pos.push(x * R, y * R, z * R); rnd.push(Math.random()); }
  }
  var dotGeo = new T.BufferGeometry();
  dotGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  dotGeo.setAttribute('aRnd', new T.Float32BufferAttribute(rnd, 1));
  var dotMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uSize: { value: (isSmall ? 2.7 : 3.0) * DPR },
      uA: { value: new T.Color('#5be49b') }, uB: { value: new T.Color('#e9fff3') }
    },
    vertexShader: [
      'attribute float aRnd; uniform float uSize; varying float vA; varying float vR;',
      'void main(){',
      '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
      '  vec3 n = normalize(normalMatrix * position);',
      '  float facing = dot(n, normalize(-mv.xyz));',
      '  vA = smoothstep(-0.05, 0.6, facing); vR = aRnd;',
      '  gl_PointSize = uSize * (300.0 / -mv.z);',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime; uniform vec3 uA; uniform vec3 uB; varying float vA; varying float vR;',
      'void main(){',
      '  float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;',
      '  float a = smoothstep(0.5, 0.18, d);',
      '  float tw = 0.6 + 0.4 * sin(uTime * 1.3 + vR * 50.0);',
      '  vec3 col = mix(uA, uB, vR * 0.55);',
      '  gl_FragColor = vec4(col, a * vA * tw);',
      '}'
    ].join('\n')
  });
  spin.add(new T.Points(dotGeo, dotMat));

  /* ---------- markers ---------- */
  var markers = [];
  function addMarker(lat, lon, color, big) {
    var p = ll(lat, lon, R * 1.004);
    var n = p.clone().normalize();
    var g = new T.Group();
    g.position.copy(p);
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n);
    var c = new T.Color(color);
    var dot = new T.Mesh(new T.CircleGeometry(big ? 2.1 : 1.35, 24), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false }));
    var ring = new T.Mesh(new T.RingGeometry(big ? 2.6 : 1.7, big ? 3.3 : 2.2, 40), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T.DoubleSide }));
    g.add(dot); g.add(ring);
    if (big) {
      var beam = new T.Mesh(
        new T.CylinderGeometry(0.35, 0.35, 26, 8, 1, true),
        new T.ShaderMaterial({
          transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
          uniforms: { color: { value: c } },
          vertexShader: 'varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
          fragmentShader: 'uniform vec3 color; varying float vY; void main(){ gl_FragColor = vec4(color, (1.0 - vY) * 0.9); }'
        })
      );
      beam.rotation.x = Math.PI / 2; beam.position.z = 13;
      g.add(beam);
    }
    spin.add(g);
    var m = { group: g, ring: ring, phase: Math.random() * 6.28, big: big };
    markers.push(m);
    return m;
  }

  /* ---------- arcs ---------- */
  var arcs = [];
  var arcVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
  var arcFS = [
    'uniform float uTime; uniform vec3 uColor; uniform float uOff; uniform float uSpeed; uniform float uShow; varying vec2 vUv;',
    'void main(){',
    '  if (vUv.x > uShow) discard;',
    '  float head = fract(uTime * uSpeed + uOff) * 1.5 - 0.25;',
    '  float d = head - vUv.x;',
    '  float trail = d > 0.0 ? exp(-d * 9.0) : smoothstep(-0.02, 0.0, d);',
    '  float a = 0.16 + trail * 1.15;',
    '  gl_FragColor = vec4(uColor * a, a);',
    '}'
  ].join('\n');

  function addArc(from, to, color, offset) {
    var v1 = ll(from.lat, from.lon, R), v2 = ll(to.lat, to.lon, R);
    var ang = v1.angleTo(v2);
    var alt = R * (0.08 + ang * 0.32);
    var m1 = v1.clone().lerp(v2, 0.25).normalize().multiplyScalar(R + alt);
    var m2 = v1.clone().lerp(v2, 0.75).normalize().multiplyScalar(R + alt);
    var curve = new T.CubicBezierCurve3(v1, m1, m2, v2);
    var mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: new T.Color(color) }, uOff: { value: offset }, uSpeed: { value: 0.16 + Math.random() * 0.06 }, uShow: { value: reduced ? 1 : 0 } },
      vertexShader: arcVS, fragmentShader: arcFS
    });
    var mesh = new T.Mesh(new T.TubeGeometry(curve, 64, isSmall ? 0.55 : 0.45, 6, false), mat);
    spin.add(mesh);
    arcs.push(mesh);
  }

  var hub = cfg.hub || { lat: 20.6, lon: 78.9, name: 'India' };
  var IMPORT_C = '#ffb547', EXPORT_C = '#5be49b';
  addMarker(hub.lat, hub.lon, '#ffffff', true);

  var labels = [];
  function addLabel(lat, lon, title, sub, color, cls) {
    if (!labelBox) return;
    var el = document.createElement('div');
    el.className = 'glabel ' + (cls || '');
    el.style.setProperty('--c', color);
    el.innerHTML = '<i></i><b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '');
    labelBox.appendChild(el);
    labels.push({ el: el, local: ll(lat, lon, R * 1.02), on: false });
  }
  addLabel(hub.lat, hub.lon, hub.name || 'India', 'Hub', '#ffffff', 'is-hub');

  (cfg.imports || []).forEach(function (o, idx) {
    addMarker(o.lat, o.lon, o.color || IMPORT_C, false);
    addArc(o, hub, IMPORT_C, idx * 0.137);
    addLabel(o.lat, o.lon, o.name, o.product, o.color || IMPORT_C);
  });
  (cfg.exports || []).forEach(function (o, idx) {
    addMarker(o.lat, o.lon, EXPORT_C, false);
    addArc(hub, o, EXPORT_C, 0.5 + idx * 0.173);
  });

  /* ---------- stars ---------- */
  var sp = [], sr = [];
  for (var s = 0; s < (isSmall ? 350 : 700); s++) {
    var v = new T.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize().multiplyScalar(700 + Math.random() * 1400);
    sp.push(v.x, v.y, v.z); sr.push(Math.random());
  }
  var starGeo = new T.BufferGeometry();
  starGeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  starGeo.setAttribute('aRnd', new T.Float32BufferAttribute(sr, 1));
  var stars = new T.Points(starGeo, new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPx: { value: DPR } },
    vertexShader: 'attribute float aRnd; uniform float uPx; varying float vR; void main(){ vR = aRnd; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = (1.0 + aRnd * 2.2) * uPx; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uTime; varying float vR; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float tw = 0.35 + 0.65 * abs(sin(uTime * (0.4 + vR) + vR * 30.0)); gl_FragColor = vec4(vec3(0.85, 1.0, 0.92), smoothstep(0.5, 0.0, d) * tw * 0.8); }'
  }));
  scene.add(stars);

  /* ---------- orientation: face India ---------- */
  /* centre the view on the whole trade network (Africa → SE Asia), not just India */
  var focusLon = hub.lon - 16, focusLat = 14;
  var baseRotY = -(focusLon + 90) * D;
  var baseTilt = focusLat * D;
  spin.rotation.y = baseRotY - 1.2;
  tilt.rotation.x = baseTilt;

  /* ---------- interaction ---------- */
  var drag = { on: false, x: 0, y: 0, offY: 0, offX: 0, vel: 0 };
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  canvas.addEventListener('pointerdown', function (e) {
    drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.vel = 0;
    wrap.classList.add('dragging');
  });
  window.addEventListener('pointermove', function (e) {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    if (!drag.on) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    drag.offY += dx * 0.006; drag.vel = dx * 0.006;
    drag.offX = Math.max(-0.6, Math.min(0.6, drag.offX + dy * 0.004));
  });
  window.addEventListener('pointerup', function () { drag.on = false; wrap.classList.remove('dragging'); });

  /* ---------- layout ---------- */
  var W = 1, H = 1;
  function layout() {
    var r = wrap.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    var wide = W > 960;
    camera.position.z = wide ? 395 : 365;
    camera.updateProjectionMatrix();
    var halfH = Math.tan(camera.fov * D / 2) * camera.position.z;
    var halfW = halfH * camera.aspect;
    if (wide) { root.position.set(halfW * 0.4, -6, 0); }
    else { root.position.set(0, 0, 0); }
  }
  window.addEventListener('resize', layout);
  layout();

  /* ---------- intro & visibility ---------- */
  var state = { intro: reduced ? 1 : 0, active: true };
  var api = {
    intro: function () {
      if (window.gsap && !reduced) {
        gsap.to(state, { intro: 1, duration: 2.6, ease: 'expo.out' });
        arcs.forEach(function (a, i) {
          gsap.to(a.material.uniforms.uShow, { value: 1, duration: 1.6, delay: 0.9 + i * 0.12, ease: 'power2.inOut' });
        });
      } else {
        state.intro = 1;
        arcs.forEach(function (a) { a.material.uniforms.uShow.value = 1; });
      }
    }
  };
  window.GlobiraGlobe = api;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { state.active = en[0].intersectionRatio > 0.12; if (state.active) loop(); }, { threshold: [0, 0.12, 0.3] }).observe(wrap);
  }

  /* ---------- render loop ---------- */
  var clock = new T.Clock(), t = 0, running = false;
  var tmp = new T.Vector3(), camDir = new T.Vector3(), nrm = new T.Vector3(), toCam = new T.Vector3();
  var lastDraw = 0, lastScroll = 0, perf = { n: 0, sum: 0, last: 0, level: 0 };
  function govern(now) {          /* adaptive quality: if frames are slow, step down (1.25x -> 1x -> 30 fps) */
    if (perf.last && t > 2.5) { var d = now - perf.last; if (d < 120) { perf.sum += d; perf.n++; } }
    perf.last = now;
    if (perf.n >= 90) {
      var avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0;
      if (avg > 21 && perf.level < 3) {
        perf.level++;
        if (perf.level < 3) {
          DPR = perf.level === 1 ? Math.min(DPR, 1.25) : 1;
          renderer.setPixelRatio(DPR);
          dotMat.uniforms.uSize.value = (isSmall ? 2.7 : 3.0) * DPR;
          stars.material.uniforms.uPx.value = DPR;
          layout();
        }
      }
    }
  }
  window.addEventListener('scroll', function () { lastScroll = performance.now(); }, { passive: true });
  function loop() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    if (!state.active) { running = false; return; }
    now = now || performance.now();
    var gap = (now - lastScroll < 160 || perf.level >= 3) ? 30 : 12;                         /* ~30 fps while scrolling, 60 fps otherwise */
    if (now - lastDraw < gap) { requestAnimationFrame(frame); return; }   /* max ~60 fps, also on 120 Hz screens */
    lastDraw = now; if (now - lastScroll >= 160) govern(now); else perf.last = 0;
    var dt = Math.min(clock.getDelta(), 0.05);
    t += dt;

    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    if (!drag.on) {
      drag.vel *= 0.94;
      drag.offY += drag.vel;
      drag.offX *= 0.985;
    }
    var drift = reduced ? 0 : Math.sin(t * 0.15) * 0.38;
    var target = baseRotY + drift + drag.offY + mouse.x * 0.18;
    var introOff = (1 - state.intro) * -1.6;
    spin.rotation.y += (target + introOff - spin.rotation.y) * 0.06;
    tilt.rotation.x += (baseTilt + drag.offX + mouse.y * 0.08 - tilt.rotation.x) * 0.06;
    var sc = 0.55 + 0.45 * state.intro;
    tilt.scale.setScalar(sc);
    stars.rotation.y = t * 0.006;
    camera.position.x = mouse.x * 8; camera.position.y = -mouse.y * 6;
    camera.lookAt(0, 0, 0);

    dotMat.uniforms.uTime.value = t;
    stars.material.uniforms.uTime.value = t;
    for (var i = 0; i < arcs.length; i++) arcs[i].material.uniforms.uTime.value = t;
    for (var j = 0; j < markers.length; j++) {
      var m = markers[j], k = ((t * 0.6 + m.phase) % 1.6) / 1.6;
      m.ring.scale.setScalar(1 + k * (m.big ? 2.4 : 1.8));
      m.ring.material.opacity = (1 - k) * 0.9;
    }

    renderer.render(scene, camera);

    /* labels */
    if (labels.length) {
      camDir.copy(camera.position);
      for (var l = 0; l < labels.length; l++) {
        var lb = labels[l];
        tmp.copy(lb.local);
        spin.localToWorld(tmp);
        nrm.copy(tmp).sub(root.position).normalize();
        var facing = nrm.dot(toCam.copy(camDir).sub(tmp).normalize());
        var vis = facing > 0.25 && state.intro > 0.7;
        tmp.project(camera);
        var sx = (tmp.x * 0.5 + 0.5) * W, sy = (-tmp.y * 0.5 + 0.5) * H;
        lb.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
        var flip = sx > W - 190;
        if (flip !== lb.flip) { lb.flip = flip; lb.el.classList.toggle('flip', flip); }
        if (vis !== lb.on) { lb.on = vis; lb.el.classList.toggle('on', vis); }
      }
    }
    requestAnimationFrame(frame);
  }
  loop();
})();
