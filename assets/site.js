(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasAnime = !!window.anime;
  if (reduce || !hasAnime) root.classList.remove('js');

  /* ---------- Three.js: AI architecture scene ---------- */
  function initScene() {
    var canvas = document.getElementById('scene');
    var hero = document.getElementById('hero');
    if (!window.THREE || !canvas || !hero) return;
    var T = THREE;
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 17);
    var world = new T.Group();
    scene.add(world);

    var ACCENT = 0x8fb2ee, EDGE = 0x2a3a55, NODE = 0x6b7fa3, MODEL = 0xe9edf5, RAGC = 0x5e86c8, OBSC = 0x9fb6e0;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function V(x, y, z) { return new T.Vector3(x, y, z); }

    function addNode(pos, r, color) {
      var m = new T.Mesh(new T.SphereGeometry(r, 18, 18), new T.MeshBasicMaterial({ color: color }));
      m.position.copy(pos);
      var halo = new T.Mesh(new T.SphereGeometry(r * 2.4, 18, 18), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.08 }));
      m.add(halo);
      world.add(m);
      return m;
    }
    var apps = [], models = [], i;
    for (i = 0; i < 4; i++) apps.push(addNode(V(-3.6, -2.1 + i * 1.4, 0), 0.2, NODE));
    for (i = 0; i < 3; i++) models.push(addNode(V(3.6, -1.9 + i * 1.9, 0), 0.28, MODEL));

    var gw = new T.Group();
    var gwWire = new T.Mesh(new T.IcosahedronGeometry(0.85, 1), new T.MeshBasicMaterial({ color: ACCENT, wireframe: true, transparent: true, opacity: 0.55 }));
    var gwCore = new T.Mesh(new T.SphereGeometry(0.3, 24, 24), new T.MeshBasicMaterial({ color: ACCENT }));
    var gwRing = new T.Mesh(new T.TorusGeometry(1.25, 0.014, 8, 120), new T.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.5 }));
    gwRing.rotation.x = Math.PI / 2.4;
    gw.add(gwWire, gwCore, gwRing);
    world.add(gw);
    var GW = V(0, 0, 0);

    function edge(a, b, opacity) {
      var g = new T.BufferGeometry().setFromPoints([a, b]);
      world.add(new T.Line(g, new T.LineBasicMaterial({ color: EDGE, transparent: true, opacity: opacity })));
    }
    apps.forEach(function (n) { edge(n.position, GW, 0.8); });
    models.forEach(function (n) { edge(GW, n.position, 0.8); });


    function pick(a) { return a[Math.floor(Math.random() * a.length)].position; }
    function newPath() { return [pick(apps), GW, pick(models)]; }
    var pulses = [];
    for (i = 0; i < 9; i++) {
      var pm = new T.Mesh(new T.SphereGeometry(0.11, 12, 12), new T.MeshBasicMaterial({ color: 0xdde9ff }));
      var trail = new T.Mesh(new T.SphereGeometry(0.17, 10, 10), new T.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.18 }));
      pm.add(trail);
      world.add(pm);
      pulses.push({ mesh: pm, path: newPath(), t: Math.random() * 2, speed: rnd(0.3, 0.45) });
    }

    var labelDefs = [];
    var labelBox = document.getElementById('labels');
    var labels = labelDefs.map(function (d) {
      var el = document.createElement('span');
      el.textContent = d.text;
      labelBox.appendChild(el);
      return { el: el, def: d, v: new T.Vector3() };
    });

    var w = 1, h = 1;
    function resize() {
      w = hero.clientWidth; h = hero.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var narrow = w < 900;
      if (narrow) {
        var visW = 14.07 * camera.aspect, unitPx = h / 14.07;
        var sc = Math.min(1, (visW * 0.88) / 8.6);
        world.scale.setScalar(sc);
        world.position.x = 0;
        world.position.y = -(h / 2 - Math.min(150, h * 0.14)) / unitPx;
      } else {
        world.position.x = 5.4;
        world.position.y = -3.2;
        world.scale.setScalar(Math.min(0.82, w / 1700));
      }
    }
    resize();
    window.addEventListener('resize', resize);

    var mx = 0, my = 0, rx = 0, ry = 0;
    hero.addEventListener('pointermove', function (e) {
      var b = hero.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width - 0.5;
      my = (e.clientY - b.top) / b.height - 0.5;
    });

    var flash = 0, clock = new T.Clock(), running = true;
    function place(labelsOn) {
      if (!labelsOn) return;
      labels.forEach(function (l) {
        l.v.copy(l.def.node.position);
        l.v.y += l.def.dy;
        world.localToWorld(l.v);
        l.v.project(camera);
        var x = (l.v.x * 0.5 + 0.5) * w, y = (-l.v.y * 0.5 + 0.5) * h;
        l.el.style.transform = 'translate(' + (x + 10).toFixed(1) + 'px,' + (y - 10).toFixed(1) + 'px)';
      });
    }
    function frame(dt, t) {
      ry += (mx * 0.3 - ry) * 0.04;
      rx += (my * 0.18 - rx) * 0.04;
      world.rotation.y = ry + Math.sin(t * 0.2) * 0.06;
      world.rotation.x = rx;
      gwWire.rotation.y += dt * 0.4; gwWire.rotation.x += dt * 0.2;
      gwRing.rotation.z += dt * 0.4;
      flash = Math.max(0, flash - dt * 2.2);
      var gs = 1 + flash * 0.35;
      gwCore.scale.setScalar(gs);
      pulses.forEach(function (p) {
        var before = Math.floor(p.t);
        p.t += dt * p.speed;
        var seg = Math.floor(p.t);
        if (seg >= p.path.length - 1) { p.path = newPath(); p.t = 0; seg = 0; }
        else if (seg !== before && p.path[seg] === GW) flash = 1;
        var f = p.t - seg, a = p.path[seg], b = p.path[seg + 1];
        p.mesh.position.lerpVectors(a, b, f);
      });
      renderer.render(scene, camera);
      place(true);
    }

    if (reduce) { frame(0.016, 1); window.addEventListener('resize', function () { frame(0, 1); }); return; }
    new IntersectionObserver(function (en) { running = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    (function loop() {
      requestAnimationFrame(loop);
      if (!running) return;
      var dt = Math.min(clock.getDelta(), 0.05);
      frame(dt, clock.elapsedTime);
    })();
  }

  /* ---------- anime.js: text, portrait, reveals ---------- */
  function splitWords(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span');
          s.className = 'hw'; s.textContent = part;
          frag.appendChild(s);
        });
        el.replaceChild(frag, n);
      } else if (n.nodeType === 1) { splitWords(n); }
    });
  }

  function initMotion() {
    var h1 = document.getElementById('hero-h');
    var prog = document.createElement('div');
    prog.setAttribute('aria-hidden', 'true');
    prog.style.cssText = 'position:fixed;left:0;top:0;height:2px;width:100%;background:#8FB2EE;transform:scaleX(0);transform-origin:left;z-index:50';
    document.body.appendChild(prog);
    window.addEventListener('scroll', function () {
      var m = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = 'scaleX(' + (m > 0 ? scrollY / m : 0) + ')';
    }, { passive: true });

    if (reduce || !hasAnime) return;
    splitWords(h1);
    anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: '.hw', translateY: [48, 0], opacity: [0, 1], delay: anime.stagger(55), duration: 1100 })
      .add({ targets: '.rv-now', translateY: [24, 0], opacity: [0, 1], delay: anime.stagger(110), duration: 900 }, '-=800');

    anime({ targets: '#ring', rotate: 360, duration: 30000, easing: 'linear', loop: true });


    var groups = [
      'section[aria-label="Results"] > div > div',
      '#problems > div:first-child > *', '#problems > div:last-child > div',
      '#engagements > div:first-child > *', '#engagements article',
      '#approach > div:first-child > *', '#approach li',
      '#work > div:first-child > *', '#work article',
      '#companies .grp', '#stack .grp', '#credentials .grp', '#contact > div'
    ];
    var targets = [];
    groups.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el, i) {
        el.classList.add('rv'); el.dataset.d = String((i % 4) * 90); targets.push(el);
      });
    });
    document.querySelectorAll('#stack .tile').forEach(function (s) { s.style.opacity = 0; });

    function counters(el) {
      el.querySelectorAll('[data-count]').forEach(function (c) {
        var n = +c.dataset.count, suf = c.dataset.suffix || '', o = { v: 0 };
        anime({ targets: o, v: n, round: 1, duration: 1900, easing: 'easeOutExpo', update: function () { c.textContent = o.v.toLocaleString('en-US') + suf; } });
      });
    }
    function show(el) {
      anime({ targets: el, translateY: [36, 0], opacity: [0, 1], duration: 900, delay: +el.dataset.d || 0, easing: 'easeOutCubic' });
      counters(el);
      var chipsIn = el.querySelectorAll('.tile');
      if (chipsIn.length) anime({ targets: chipsIn, opacity: [0, 1], scale: [0.8, 1], delay: anime.stagger(28, { start: 200 }), duration: 500, easing: 'easeOutBack' });
    }
    if (!('IntersectionObserver' in window)) { targets.forEach(function (t) { t.style.opacity = 1; }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  initScene();
  initMotion();
})();
