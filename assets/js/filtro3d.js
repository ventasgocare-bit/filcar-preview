/* =========================================================================
   FILCAR — filtro industrial en 3D (Three.js r158, sin módulos)
   Se arma por código: tapas metálicas, malla exterior de metal expandido,
   tubo interior perforado y papel filtrante plisado.
   Modos:
     - "hero":  filtro armado que gira; se abre un poco al pasar el mouse.
     - "story": vista explotada controlada por scroll (reacondicionamiento).
   API: window.FilcarFilter3D.mount(el, { mode, labels }) -> { setProgress(p) }
   ========================================================================= */
(function () {
  "use strict";

  function webglOK() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return ease(clamp((p - a) / (b - a), 0, 1)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  function canvasTex(w, h, draw, rx, ry) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = 4;
    return t;
  }

  // Malla de metal expandido (rombos): blanco = metal, negro = hueco
  function diamondAlpha(rx, ry) {
    return canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#fff"; g.lineWidth = 10;
      g.beginPath();
      // rombo con vértices en los bordes: al repetirse forma la malla completa
      g.moveTo(0, h / 2); g.lineTo(w / 2, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h); g.closePath();
      g.stroke();
    }, rx || 74, ry || 15);
  }

  // Cuerpo armado (historia): malla de metal expandido oscura sobre papel
  // amarillo plisado, con colores tomados del video del taller. Rombos altos
  // (alto ≈ 1,5 × ancho), igual que la malla real. Se repite sin costuras.
  function meshPaperTex(rx, ry) {
    return canvasTex(512, 512, function (g, w, h) {
      var cols = 8, rows = 4, cw = w / cols, chh = h / rows, x, y, i;
      // papel plisado: franjas verticales con luz y sombra
      var pleat = w / 16;
      for (x = 0; x < w; x += pleat) {
        var gr = g.createLinearGradient(x, 0, x + pleat, 0);
        gr.addColorStop(0, "#b9800f"); gr.addColorStop(0.35, "#f2c43c"); gr.addColorStop(0.55, "#fbe07a"); gr.addColorStop(1, "#c98f16");
        g.fillStyle = gr; g.fillRect(x, 0, pleat + 1, h);
      }
      for (i = 0; i < 1400; i++) {
        var fx = Math.random() * w, fy = Math.random() * h;
        g.strokeStyle = "rgba(120,80,10," + (Math.random() * .08) + ")"; g.lineWidth = .7;
        g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy + 6 + Math.random() * 20); g.stroke();
      }
      // malla: rombos con vértices en los bordes de cada celda
      function diamonds(color, lw, dx, dy) {
        g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = "round";
        for (var r = -1; r <= rows; r++) for (var c = -1; c <= cols; c++) {
          var ox = c * cw + dx, oy = r * chh + dy;
          g.beginPath();
          g.moveTo(ox, oy + chh / 2); g.lineTo(ox + cw / 2, oy); g.lineTo(ox + cw, oy + chh / 2); g.lineTo(ox + cw / 2, oy + chh); g.closePath();
          g.stroke();
        }
      }
      diamonds("rgba(0,0,0,.35)", 13, 2, 3);       // sombra de la malla sobre el papel
      diamonds("#25272c", 10, 0, 0);               // hebra metálica
      diamonds("rgba(150,155,165,.55)", 2.2, -1.5, -1.5); // brillo del canto
    }, rx, ry);
  }

  // Banda lateral de la tapa (historia): metal claro mate con leves marcas
  function capBandTex(rx) {
    return canvasTex(512, 64, function (g, w, h) {
      g.fillStyle = "#e3e5e7"; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 260; i++) {
        var v = 190 + Math.random() * 50 | 0;
        g.fillStyle = "rgba(" + v + "," + v + "," + (v + 4) + ",.25)";
        g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 30, 1 + Math.random() * 2);
      }
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "rgba(255,255,255,.35)"); gr.addColorStop(.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(60,60,70,.18)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, rx, 1);
  }

  // Plancha perforada: blanco = metal, negro = agujero
  function perforatedAlpha() {
    return canvasTex(64, 64, function (g, w, h) {
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#000";
      [[16, 16], [48, 48]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 10, 0, Math.PI * 2); g.fill(); });
    }, 30, 16);
  }

  // Papel filtrante: fibras verticales y leve variación de tono
  function paperTex() {
    return canvasTex(512, 256, function (g, w, h) {
      g.fillStyle = "#f1dc9c"; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 2600; i++) {
        var x = Math.random() * w, y = Math.random() * h, l = 6 + Math.random() * 30, a = Math.random() * .08;
        g.strokeStyle = Math.random() < .5 ? "rgba(120,90,30," + a + ")" : "rgba(255,255,240," + a + ")";
        g.lineWidth = .6 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 2, y + l); g.stroke();
      }
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "rgba(90,60,10,.10)"); gr.addColorStop(.08, "rgba(0,0,0,0)"); gr.addColorStop(.92, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(90,60,10,.12)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, 6, 1);
  }

  // Metal cepillado: rayas finas en una dirección (para la rugosidad)
  function brushedTex() {
    return canvasTex(512, 64, function (g, w, h) {
      g.fillStyle = "#6a6a6a"; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 900; i++) {
        var y = Math.random() * h, v = 80 + Math.random() * 90 | 0;
        g.strokeStyle = "rgba(" + v + "," + v + "," + v + ",.35)"; g.lineWidth = Math.random() * 1.2;
        g.beginPath(); g.moveTo(Math.random() * w, y); g.lineTo(Math.random() * w, y); g.stroke();
      }
    }, 4, 1);
  }

  // Sombra suave bajo el filtro
  function blobTex() {
    return canvasTex(128, 128, function (g, w, h) {
      var r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, "rgba(13,18,48,.55)"); r.addColorStop(1, "rgba(13,18,48,0)");
      g.fillStyle = r; g.fillRect(0, 0, w, h);
    });
  }

  // Papel plisado: zigzag cerrado alrededor del eje
  function pleatGeometry(n, ro, ri, h) {
    var pos = [], uv = [], idx = [], steps = n * 2, i;
    for (i = 0; i <= steps; i++) {
      var a = i / steps * Math.PI * 2, r = (i % 2 === 0) ? ro : ri;
      var x = Math.cos(a) * r, z = Math.sin(a) * r;
      pos.push(x, -h / 2, z, x, h / 2, z);
      uv.push(i / steps, 0, i / steps, 1);
    }
    for (i = 0; i < steps; i++) {
      var a0 = i * 2, b0 = a0 + 1, a1 = a0 + 2, b1 = a0 + 3;
      idx.push(a0, b0, a1, b0, b1, a1);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g = g.toNonIndexed();
    g.computeVertexNormals();
    return g;
  }

  // Tapa metálica con canal (perfil girado)
  function capGeometry(rIn, rOut) {
    var p = [
      [rIn, -0.1], [rIn, 0.025], [rOut, 0.025], [rOut, -0.27],
      [rOut - 0.03, -0.27], [rOut - 0.03, -0.012], [rIn + 0.035, -0.012], [rIn + 0.035, -0.1]
    ].map(function (v) { return new THREE.Vector2(v[0], v[1]); });
    p.push(p[0].clone());
    return new THREE.LatheGeometry(p, 96);
  }

  // Ambiente para reflejos metálicos (estudio simple)
  function buildEnvironment(renderer) {
    var env = new THREE.Scene();
    var geo = new THREE.SphereGeometry(10, 32, 16);
    var cols = [], pos = geo.attributes.position, top = new THREE.Color("#f4f6ff"), bot = new THREE.Color("#6b7080"), c = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      var t = clamp((pos.getY(i) + 10) / 20, 0, 1);
      c.copy(bot).lerp(top, Math.pow(t, .8));
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    env.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })));
    function panel(x, y, z, w, h, k, col) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col || "#ffffff").multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    }
    panel(5, 5, 5, 6, 4, 4);
    panel(-6, 2, -3, 3, 6, 2.2, "#9fb0ff");
    panel(-4, -3, 5, 4, 2, 0.9, "#ffd6d2");
    panel(0, 8, 0, 8, 8, 3);
    var pm = new THREE.PMREMGenerator(renderer);
    var tex = pm.fromScene(env, 0.035).texture;
    pm.dispose();
    return tex;
  }

  function mount(el, opts) {
    opts = opts || {};
    if (!el || !window.THREE || !webglOK()) return null;
    if (el.querySelector("canvas")) return null; // montaje idempotente

    var mode = opts.mode || "hero";
    // Portada: kit real de Filcar (primario + secundario, tapas de poliuretano).
    // Historia de reacondicionamiento: filtro de tapas metálicas.
    var kit = mode !== "story";
    var H = kit ? 2.45 : 1.75, R = kit ? 1.0 : 1.15, RI = kit ? 0.74 : 0.93;
    var IMG = (opts.imgBase || "assets/img/"), VER = "?v=" + (opts.ver || (window.__FILCAR__ && window.__FILCAR__.version) || "1");

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.environment = buildEnvironment(renderer);
    var camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f9c, 0.55));
    var key = new THREE.DirectionalLight(0xfff6ea, 2.4); key.position.set(1.2, 9, 2.2); scene.add(key);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
    key.shadow.camera.left = key.shadow.camera.bottom = -4; key.shadow.camera.right = key.shadow.camera.top = 4;
    var fill = new THREE.DirectionalLight(0xffffff, 0.6); fill.position.set(-4, 2, 5); scene.add(fill);
    var rim = new THREE.DirectionalLight(0xb9c4ff, 1.2); rim.position.set(-5, 2, -4); scene.add(rim);
    var red = new THREE.DirectionalLight(0xff4a3d, 0); red.position.set(-4, -3, 4); scene.add(red);

    var root = new THREE.Group(); scene.add(root);
    var filter = new THREE.Group(); root.add(filter);

    // Materiales
    var metalClean = new THREE.Color(kit ? "#c9ced6" : "#a9aeb4"), metalDirty = new THREE.Color("#6f5b45");
    var brushed = brushedTex();
    var capMat = kit
      ? new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#18191d"), metalness: 0, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.45, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: metalClean.clone(), metalness: 0.45, roughness: 0.5, roughnessMap: brushed });
    var meshClean = new THREE.Color(kit ? "#2f3136" : "#2c2e33");
    var meshMat = new THREE.MeshStandardMaterial({ color: meshClean.clone(), metalness: 0.95, roughness: 0.3, alphaMap: kit ? diamondAlpha() : diamondAlpha(58, 7), alphaTest: 0.5, side: THREE.DoubleSide });
    var tubeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#b9bec9"), metalness: 0.8, roughness: 0.4, alphaMap: perforatedAlpha(), alphaTest: 0.5, side: THREE.DoubleSide });
    var ptex = paperTex(); ptex.colorSpace = THREE.SRGBColorSpace;
    var paperNew = new THREE.MeshStandardMaterial({ color: new THREE.Color(kit ? "#f3ead8" : "#f6c63e"), map: ptex, bumpMap: ptex, bumpScale: 0.6, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    var paperOld = new THREE.MeshStandardMaterial({ color: new THREE.Color("#4a3c30"), roughness: 0.95, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    var gasketMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#1a1b20"), roughness: 0.75, metalness: 0 });

    // Piezas
    function lathe(pts) { var p = pts.map(function (v) { return new THREE.Vector2(v[0], v[1]); }); p.push(p[0].clone()); var g = new THREE.LatheGeometry(p, 160); g.computeVertexNormals(); return g; }
    // Perfil con esquinas redondeadas: arc(centroR, centroY, radio, ángulo inicial, ángulo final)
    function arc(cx, cy, r, a0, a1) { var o = []; for (var k = 0; k <= 5; k++) { var a = (a0 + (a1 - a0) * k / 5) * Math.PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
    function puTop(ri, ro, cr) { var c = 0.035; return lathe([].concat([[cr, -0.05]], arc(cr + c, 0.30 - c, c, 180, 90), arc(cr + 0.18 - c, 0.30 - c, c, 90, 0), [[cr + 0.18, 0.13]], arc(cr + 0.18 + c, 0.10 + c, c, 180, 270), arc(ro - c - 0.01, 0.10 - c - 0.01, c + 0.01, 90, 0), arc(ro - c - 0.01, -0.24 + c + 0.01, c + 0.01, 0, -90), [[ro - 0.08, -0.24], [ro - 0.08, -0.05]])); }
    function puBot(ri, ro) { var c = 0.045; return lathe([].concat([[ri - 0.12, 0.02], [ri - 0.12, -0.13]], arc(ri - 0.09, -0.13, 0.03, 180, 270), arc(ro - c, -0.16 + c, c, 270, 360), arc(ro - c, 0.16 - c, c, 0, 90), [[ro - 0.08, 0.16], [ro - 0.08, 0.02]])); }
    var capGeo = kit ? null : capGeometry(RI - 0.06, R + 0.1);
    var capTop = new THREE.Group();
    var capTopMesh = new THREE.Mesh(kit ? puTop(RI, R + 0.09, 0.6) : capGeo, capMat); capTop.add(capTopMesh);
    var gasket = new THREE.Mesh(new THREE.TorusGeometry((RI + R) / 2 + 0.02, 0.075, 16, 120), gasketMat);
    gasket.rotation.x = Math.PI / 2; gasket.position.y = 0.07; capTop.add(gasket);
    var capBot = new THREE.Group();
    var capBotMesh = new THREE.Mesh(kit ? puBot(RI, R + 0.09) : capGeo, capMat); if (!kit) capBotMesh.rotation.x = Math.PI; capBot.add(capBotMesh);
    if (kit) gasket.visible = false;

    var outer = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.055, R + 0.055, H, 96, 1, true), meshMat);
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(RI - 0.02, RI - 0.02, H, 64, 1, true), tubeMat);
    var pleatGeo = pleatGeometry(88, R, RI + 0.03, H - 0.04);
    var mediaNew = new THREE.Mesh(pleatGeo, paperNew);
    var mediaOld = new THREE.Mesh(pleatGeo, paperOld);

    if (!kit) [capTop, capBot].forEach(function (c, k) {
      var lip = new THREE.Mesh(new THREE.TorusGeometry(R + 0.1, 0.022, 10, 120), capMat);
      lip.rotation.x = Math.PI / 2; lip.position.y = k ? 0.27 : -0.27; c.add(lip);
    });
    var loader = new THREE.TextureLoader(), WHITE = new THREE.Color("#ffffff"), skinDirty = new THREE.Color("#5a4632");
    function photoTex(name, rx, onload) {
      var t = loader.load(IMG + name + VER, onload);
      t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(rx, 1); t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    }
    var skinTex = kit ? photoTex("textura-kit-primario.webp", 6) : meshPaperTex(7.25, 1.75);
    if (!kit) { skinTex.colorSpace = THREE.SRGBColorSpace; skinTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
    var skinMat = new THREE.MeshStandardMaterial({ map: skinTex, bumpMap: kit ? null : skinTex, bumpScale: kit ? 0 : 1.2, roughness: kit ? 0.55 : 0.7, metalness: kit ? 0.08 : 0.15, transparent: true });
    var skin = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.06, R + 0.06, H - 0.02, 128, 1, true), skinMat);
    var bandTex = kit ? photoTex("textura-filtro-tapa.webp", 9) : capBandTex(6);
    if (!kit) bandTex.colorSpace = THREE.SRGBColorSpace;
    var capSkinMat = new THREE.MeshStandardMaterial({ map: bandTex, roughness: kit ? 0.3 : 0.55, metalness: kit ? 0.55 : 0.35 });
    if (!kit) [capTop, capBot].forEach(function (c, k) {
      var band = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.103, R + 0.103, 0.27, 128, 1, true), capSkinMat);
      band.position.y = k ? 0.135 : -0.135; c.add(band);
    });
    outer.add(skin);
    filter.add(capTop, capBot, outer, tube, mediaNew, mediaOld);

    // Pegamento (historia): se vierte en el canal de la tapa inferior, como en
    // el taller, y después se asienta el papel nuevo. Color vainilla.
    var glue = null, glueGeo = null, stream = null, glueMat = null, bottle = null, pour = null, GSEG = 160, gIn = RI - 0.02, gOut = R + 0.065, gMid = (gIn + gOut) / 2;
    if (!kit) {
      glueMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#b89a5e"), roughness: 0.38, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
      // perfil del cordón: base plana y superficie levemente abombada
      glueGeo = new THREE.LatheGeometry([
        new THREE.Vector2(gIn, 0), new THREE.Vector2(gOut, 0), new THREE.Vector2(gOut, 0.06),
        new THREE.Vector2(gMid + 0.09, 0.095), new THREE.Vector2(gMid - 0.09, 0.095), new THREE.Vector2(gIn, 0.06), new THREE.Vector2(gIn, 0)
      ], GSEG, 0, Math.PI * 2);
      glueGeo.computeVertexNormals();
      glue = new THREE.Mesh(glueGeo, glueMat); glue.visible = false;
      stream = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1, 20, 1, true), glueMat);
      stream.visible = false;
      // botella plástica blanca (como la del taller); la boquilla queda en el origen
      var bottleMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#f1eee6"), roughness: 0.55, metalness: 0 });
      bottle = new THREE.Group();
      var bTilt = new THREE.Group(); bTilt.rotation.x = 0.75; bottle.add(bTilt);
      var bBody = new THREE.Mesh(lathe([[0.001, 0.12], [0.06, 0.12], [0.07, 0.2], [0.24, 0.3], [0.26, 0.36], [0.26, 0.78], [0.24, 0.82], [0.001, 0.82]]), bottleMat);
      var bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.13, 24, 1, true), bottleMat); bNeck.position.y = 0.065;
      bTilt.add(bBody, bNeck);
      bottle.visible = false;
      pour = new THREE.Group();
      pour.add(glue, stream, bottle);
      capBot.add(pour);
    }
    var sec = null;
    if (kit) {
      var SR = 0.52, SH = 2.2;
      sec = new THREE.Group();
      var blue = new THREE.Mesh(new THREE.CylinderGeometry(SR, SR, SH, 96, 1, true), new THREE.MeshStandardMaterial({ map: photoTex("textura-kit-secundario.webp", 3), color: new THREE.Color("#e4e7f5"), roughness: 1, metalness: 0 }));
      var sTop = new THREE.Mesh(lathe([].concat([[0.3, -0.04]], arc(0.325, 0.185, 0.025, 180, 90), arc(0.395, 0.185, 0.025, 90, 0), [[0.42, 0.1]], arc(SR + 0.03, 0.07, 0.03, 90, 0), arc(SR + 0.03, -0.11, 0.03, 0, -90), [[SR + 0.0, -0.14], [SR + 0.0, -0.04]])), capMat);
      sTop.position.y = SH / 2;
      var sBot = new THREE.Mesh(lathe([].concat([[0.3, 0.03], [0.3, -0.07]], arc(SR + 0.025, -0.075, 0.03, 270, 360), arc(SR + 0.025, 0.085, 0.03, 0, 90), [[SR - 0.01, 0.115], [SR - 0.01, 0.03]])), capMat);
      sBot.position.y = -SH / 2;
      var sIn = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, SH, 48, 1, true), new THREE.MeshStandardMaterial({ color: "#0d0e12", side: THREE.BackSide, roughness: 1 }));
      sec.add(blue, sTop, sBot, sIn);
      sec.position.set(1.62, -(H - SH) / 2 - 0.02, 0.15);
      sec.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      root.add(sec);
      filter.position.x = -0.55;
    }
    filter.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    if (mode !== "story") {
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.22 }));
      ground.rotation.x = -Math.PI / 2; ground.position.y = -H / 2 - (kit ? 0.12 : 0.05); ground.receiveShadow = true; root.add(ground);
    }
    var baseTop = H / 2 + 0.02, baseBot = -H / 2 - 0.02;

    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -H / 2 - 0.35; root.add(shadow);

    root.rotation.x = 0.32;
    root.rotation.z = -0.06;

    var story = mode === "story";
    mediaOld.visible = story;
    if (!story) { mediaNew.visible = true; }

    // Etiquetas HTML proyectadas desde 3D
    var labels = {};
    if (opts.labels) {
      Array.prototype.forEach.call(opts.labels.querySelectorAll("[data-label]"), function (n) { labels[n.getAttribute("data-label")] = n; });
    }

    var state = { p: 0, glueT: 0, explode: 0, explodeTarget: 0, mx: 0, my: 0, tx: 0, ty: 0, spin: 0 };
    var halfW = story ? 3.2 : 2.25, halfH = story ? 2.45 : 2.2;

    function resize() {
      var w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      var t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      var d = Math.max(halfH / t, halfW / (t * camera.aspect));
      camera.position.set(0, story ? 0.35 : 0.2, d + 1.2);
      camera.lookAt(0, story ? 0 : -0.05, 0);
      camera.updateProjectionMatrix();
    }

    var v = new THREE.Vector3();
    function placeLabel(name, obj, ox, oy, alpha) {
      var n = labels[name]; if (!n) return;
      obj.getWorldPosition(v); v.x += ox; v.y += oy; v.project(camera);
      var x = (v.x * .5 + .5) * el.clientWidth, y = (-v.y * .5 + .5) * el.clientHeight;
      // que la etiqueta nunca se salga del área visible
      x = clamp(x - 40, 4, Math.max(4, el.clientWidth - n.offsetWidth - 4)) + 40;
      y = clamp(y, 18, el.clientHeight - 6);
      n.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      n.style.opacity = alpha.toFixed(3);
    }

    function applyStory(p) {
      var e1 = seg(p, 0.04, 0.24);   // se desarma
      var e2 = seg(p, 0.24, 0.40);   // sale el papel saturado
      var e3 = seg(p, 0.40, 0.54);   // limpieza de metales
      // se vierte el pegamento: al llegar al paso se reproduce solo (~2,5 s),
      // así se ve completo aunque el scroll sea lento o rápido
      var eg = state.glueT;
      var e4 = seg(p, 0.71, 0.85);   // entra papel nuevo y se asienta en el pegamento
      var e5 = seg(p, 0.87, 0.98);   // se vuelve a armar
      var ex = e1 * (1 - e5);
      setSkin(1 - clamp(ex * 4, 0, 1));

      // paso del pegamento: la tapa inferior pasa al frente, grande y vista
      // desde arriba; el resto de las piezas se aparta
      var f = glue ? seg(p, 0.53, 0.58) * (1 - seg(p, 0.70, 0.75)) : 0;
      capTop.position.y = baseTop + ex * 1.55 + f * 0.9;
      capBot.position.set(0, lerp(baseBot - ex * 1.35, -0.35, f), f * 1.1);
      capBot.scale.setScalar(1 + f * 0.3);
      capBot.rotation.x = f * 0.55;
      outer.position.x = ex * 1.95 + f * 1.3;
      outer.position.y = ex * 0.1 + f * 0.6;
      outer.position.z = -f * 1.2;
      tube.position.set(-f * 1.6, f * 1.1, -f * 1.4);

      // El papel sale y entra por el mismo lado que la malla (derecha),
      // pasando por detrás de ella.
      mediaOld.visible = e2 < 1;
      mediaOld.position.x = e2 * 4.6;
      mediaOld.position.z = -Math.sin(e2 * Math.PI) * 1.1 - e2 * 0.4;
      mediaOld.position.y = 0;
      mediaOld.rotation.z = 0;
      paperOld.opacity = 1 - clamp((e2 - 0.55) / 0.45, 0, 1);

      mediaNew.visible = e4 > 0;
      mediaNew.position.x = (1 - e4) * 4.6;
      mediaNew.position.z = -Math.sin((1 - e4) * Math.PI) * 1.1 - (1 - e4) * 0.4;
      mediaNew.position.y = 0;
      paperNew.opacity = clamp(e4 / 0.4, 0, 1);

      var dirt = 1 - e3;
      capMat.color.copy(metalClean).lerp(metalDirty, dirt * 0.85);
      meshMat.color.copy(meshClean).lerp(metalDirty, dirt * 0.85);
      skinMat.color.copy(WHITE).lerp(skinDirty, dirt * 0.9);
      capSkinMat.color.copy(WHITE).lerp(skinDirty, dirt * 0.85);
      capMat.roughness = lerp(kit ? 0.28 : 0.5, 0.8, dirt);
      meshMat.roughness = lerp(0.35, 0.8, dirt);

      shadow.position.y = lerp(baseBot - ex * 1.35 - 0.3, -0.85, f);
      shadow.position.z = f * 1.1;

      if (glue) {
        // el cordón crece alrededor del canal mientras cae el chorro
        var gy = 0.012;
        pour.rotation.y = -capBot.rotation.y; // el pegamento no gira con la tapa
        glue.position.y = gy;
        glue.visible = eg > 0.001;
        var per = glueGeo.index ? glueGeo.index.count / GSEG : 0;
        glueGeo.setDrawRange(0, Math.max(0, Math.round(per * GSEG * clamp(eg * 1.04, 0, 1) / per) * per));
        glue.scale.y = 0.35 + 0.65 * clamp(eg * 1.3, 0, 1);
        var sOn = eg > 0.001 && eg < 0.995;
        stream.visible = sOn;
        if (sOn) {
          var head = clamp(eg / 0.08, 0, 1), tail = clamp((eg - 0.9) / 0.1, 0, 1);
          var top = gy + 0.95, bottom = gy + 0.05;
          var y0 = lerp(top, bottom, head), y1 = lerp(top, bottom, tail);
          var len = Math.max(0.001, y0 - y1 === 0 ? 0.001 : Math.abs(y1 - (tail > 0 ? y1 : top)));
          var lo = y0, hi = tail > 0 ? y1 : top;
          if (tail > 0) { lo = bottom; hi = lerp(top, bottom, tail); }
          len = Math.max(0.001, hi - lo);
          stream.scale.set(1, len, 1);
          // el chorro recorre el círculo y deja el cordón detrás
          var ang = Math.PI * 2 * clamp(eg * 1.04, 0, 1);
          stream.position.set(Math.sin(ang) * gMid, (hi + lo) / 2, Math.cos(ang) * gMid);
        }
        // la botella da la vuelta vertiendo; entra y sale con una escala suave
        var bOn = eg > 0.001 && eg < 0.999 && f > 0.3;
        bottle.visible = bOn;
        if (bOn) {
          var bs = clamp(Math.min(eg / 0.06, (1 - eg) / 0.06), 0, 1) * f;
          var ba = Math.PI * 2 * clamp(eg * 1.04, 0, 1);
          bottle.position.set(Math.sin(ba) * gMid, top, Math.cos(ba) * gMid);
          bottle.rotation.y = ba;
          bottle.scale.setScalar(Math.max(0.001, bs));
        }
      }

      if (labels.top) {
        var la = clamp(e1 * 1.4 - e5 * 1.4, 0, 1);
        placeLabel("top", capTop, -1.9, 0.12, la);
        placeLabel("mesh", outer, -0.4, H / 2 + 0.28, la);
        placeLabel("old", mediaOld, -0.6, -H / 2 - 0.35, clamp(e1 * 1.4, 0, 1) * (1 - e2));
        placeLabel("new", mediaNew, -1.35, 0.25, clamp(e4 * 1.3, 0, 1) * (1 - e5));
        if (glue) placeLabel("glue", capBot, -1.9, -0.55, clamp(eg * 3, 0, 1) * (1 - e4));
      }
    }

    function applyHero() {
      if (kit && !opts.abrir) state.explodeTarget = 0;
      state.explode += (state.explodeTarget - state.explode) * 0.08;
      var ex = state.explode;
      setSkin(1 - clamp(ex * 3, 0, 1));
      capTop.position.y = baseTop + ex * (kit ? 0.42 : 0.7);
      capBot.position.y = baseBot - ex * (kit ? 0.3 : 0.55);
      outer.position.y = ex * 0.05;
      outer.scale.set(1 + ex * 0.22, 1, 1 + ex * 0.22);
      if (sec) { sec.position.x = 1.62 + ex * 0.45; }
    }

    function setSkin(a) { skinMat.opacity = a; skin.visible = a > 0.01; skinMat.depthWrite = a > 0.99; meshMat.visible = a < 0.99 ? true : false; mediaNew.visible = story ? mediaNew.visible : true; }
    var running = false, raf = 0, last = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      state.tx += (state.mx - state.tx) * 0.06;
      state.ty += (state.my - state.ty) * 0.06;
      state.spin += dt * (story ? 0.12 : 0.32);
      if (story) {
        if (state.p < 0.555) state.glueT = Math.max(0, state.glueT - dt / 0.6);
        else if (state.p >= 0.71) state.glueT = 1;
        else if (state.p >= 0.575) state.glueT = Math.min(1, state.glueT + Math.min((now - (state.lastNow || now)) / 1000, 0.25) / 2.4);
        state.lastNow = now; // tiempo real: en celulares lentos dura lo mismo
      }
      if (story) {
        // En la vista explotada cada pieza gira sobre su propio eje: así las
        // piezas separadas quedan en su lugar de la pantalla.
        filter.rotation.y = state.tx * 0.25;
        capTop.rotation.y = capBot.rotation.y = outer.rotation.y = tube.rotation.y = mediaNew.rotation.y = state.spin;
        mediaOld.rotation.y = state.spin;
      } else {
        filter.rotation.y = state.spin + state.tx * 0.6;
        if (sec) sec.rotation.y = state.spin * 0.8 + state.tx * 0.6;
      }
      root.rotation.x = 0.32 + state.ty * 0.18;
      if (story) applyStory(state.p); else {
        applyHero();
        filter.position.y = Math.sin(now / 1400) * 0.025;
      }
      renderer.render(scene, camera);
    }
    function start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    resize();
    if (story) applyStory(0); else applyHero();
    renderer.render(scene, camera);

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(el);
    else window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0 }).observe(el);
    } else start();

    var hoverHost = opts.hoverHost || el;
    if (matchMedia("(hover: hover)").matches) {
      window.addEventListener("pointermove", function (e) {
        state.mx = (e.clientX / window.innerWidth - .5) * 2;
        state.my = (e.clientY / window.innerHeight - .5) * 2;
      }, { passive: true });
      if (!story && opts.abrir) {
        hoverHost.addEventListener("pointerenter", function () { state.explodeTarget = 1; });
        hoverHost.addEventListener("pointerleave", function () { state.explodeTarget = 0; });
      }
    } else if (!story && opts.abrir) {
      // En pantallas táctiles: tocar abre y cierra el filtro
      hoverHost.addEventListener("click", function () { state.explodeTarget = state.explodeTarget ? 0 : 1; });
    }

    return {
      setProgress: function (p) { state.p = clamp(p, 0, 1); },
      setExplode: function (x) { state.explodeTarget = clamp(x, 0, 1); }
    };
  }

  window.FilcarFilter3D = { mount: mount, supported: webglOK };
})();
