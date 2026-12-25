/* =========================================================================
   FILCAR — interacciones del sitio (IIFE, sin módulos)
   Todo el contenido importante está en el HTML; esto solo lo enriquece.
   ========================================================================= */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");
  var CFG = window.__FILCAR__ || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // Bienvenida con cupón: aparece una vez (se recuerda 7 días al cerrarla)
  function initWelcome() {
    var w = document.querySelector(".welcome");
    if (!w) return;
    var KEY = "filcar_bienvenida", now = Date.now();
    try { var t = +localStorage.getItem(KEY); if (t && now - t < 7 * 864e5) return; } catch (e) {}
    var close = function () {
      w.classList.remove("is-on");
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      setTimeout(function () { w.hidden = true; }, 400);
    };
    w.querySelector(".welcome-x").addEventListener("click", close);
    w.querySelector(".welcome-cta").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && w.classList.contains("is-on")) close(); });
    setTimeout(function () { w.hidden = false; requestAnimationFrame(function () { w.classList.add("is-on"); }); }, 1400);
  }

  // Portada en carrusel: avanza sola, se pausa con el mouse y se puede deslizar en el celular
  function initSlides() {
    var root = document.querySelector("[data-slides]");
    if (!root) return;
    var slides = root.querySelectorAll("[data-slide]"), dots = root.querySelectorAll(".slides-dots button");
    var i = 0, MS = 6500, timer = null, paused = false;
    root.style.setProperty("--slide-ms", MS + "ms");
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      dots.forEach(function (d, k) { d.classList.remove("is-on"); void d.offsetWidth; d.classList.toggle("is-on", k === i); });
      restart();
    }
    function restart() { clearTimeout(timer); if (!paused) timer = setTimeout(function () { go(i + 1); }, MS); }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { go(k); }); });
    var p = root.querySelector("[data-prev]"), n = root.querySelector("[data-next]");
    if (p) p.addEventListener("click", function () { go(i - 1); });
    if (n) n.addEventListener("click", function () { go(i + 1); });
    root.addEventListener("mouseenter", function () { paused = true; root.classList.add("is-paused"); clearTimeout(timer); });
    root.addEventListener("mouseleave", function () { paused = false; root.classList.remove("is-paused"); go(i); });
    var x0 = null;
    root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(timer); else restart(); });
    restart();
  }

  // Sectores: el panel bajo el mouse (o con foco) se expande
  function initSectors() {
    var root = document.querySelector("[data-sx]");
    if (!root) return;
    var items = root.querySelectorAll(".sx-i");
    function open(el) { items.forEach(function (i) { i.classList.toggle("is-open", i === el); }); }
    items.forEach(function (i) { i.addEventListener("mouseenter", function () { open(i); }); i.addEventListener("focus", function () { open(i); }); });
  }

  function initCopy() {
    document.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-copy"), m = b.querySelector("[data-copy-msg]");
        var ok = function () { if (m) { m.textContent = "¡Copiado!"; setTimeout(function () { m.textContent = "Toca para copiar"; }, 1800); } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, ok); else ok();
      });
    });
  }

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[filcar] " + name + " falló:", e); }
  }

  function waLink(number, text) {
    return "https://wa.me/" + number + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ---------- Header ---------- */
  function initHeader() {
    var h = $(".site-header"); if (!h) return;
    var onScroll = function () { h.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menú móvil y desplegable ---------- */
  function initNav() {
    var t = $(".menu-toggle");
    if (t) t.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      t.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav .dd > button").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var dd = b.parentNode, open = !dd.classList.contains("is-open");
        $$(".nav .dd").forEach(function (x) { x.classList.remove("is-open"); });
        dd.classList.toggle("is-open", open);
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".dd")) $$(".nav .dd").forEach(function (x) { x.classList.remove("is-open"); });
    });
    $$(".nav a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("nav-open"); }); });
  }

  /* ---------- Barra de progreso de lectura ---------- */
  function initProgress() {
    var bar = $(".progress"); if (!bar) return;
    var on = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? clamp(window.scrollY / max, 0, 1) : 0) + ")";
    };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
  }

  /* ---------- Revelado al hacer scroll ---------- */
  function initReveal() {
    var els = $$(".reveal, .reveal-stagger");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.05, rootMargin: "0px 0px -5% 0px" });
    els.forEach(function (e) { io.observe(e); });
    // red de seguridad: nada queda oculto
    setTimeout(function () { els.forEach(function (e) { e.classList.add("is-in"); }); }, 6000);
  }

  /* ---------- Cifras que cuentan ---------- */
  function initCount() {
    var els = $$("[data-count]"); if (!els.length) return;
    var run = function (el) {
      var to = parseFloat(el.getAttribute("data-count")), pre = el.getAttribute("data-pre") || "", suf = el.getAttribute("data-suf") || "";
      var t0 = performance.now(), dur = 1400;
      (function step(now) {
        var k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + Math.round(to * e) + suf;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Inclinación 3D de tarjetas ---------- */
  function initTilt() {
    if (!matchMedia("(hover: hover)").matches) return;
    $$("[data-tilt]").forEach(function (card) {
      card.style.transformStyle = "preserve-3d";
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = "perspective(900px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 9).toFixed(2) + "deg) translateY(-4px)";
        card.style.setProperty("--gx", ((x + .5) * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", ((y + .5) * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- Botón magnético ---------- */
  function initMagnetic() {
    if (!matchMedia("(hover: hover)").matches) return;
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = "translate(" + (x * .18).toFixed(1) + "px," + (y * .28).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- Filtro 3D: portada ---------- */
  function initHero3D() {
    var host = $("[data-filter3d='hero']"); if (!host || !window.FilcarFilter3D) return;
    var fig = host.closest(".hero-figure");
    var api = window.FilcarFilter3D.mount(host, { mode: "hero", hoverHost: fig || host });
    if (api && fig) fig.classList.add("is-3d");
  }

  /* ---------- Filtro 3D: historia del reacondicionamiento ---------- */
  function initStory() {
    var sec = $("[data-story]"); if (!sec) return;
    var host = $("[data-filter3d='story']", sec);
    var steps = $$(".story-steps li", sec);
    var bar = $(".story-bar i", sec);
    var api = window.FilcarFilter3D ? window.FilcarFilter3D.mount(host, { mode: "story", labels: $(".story-labels", sec) }) : null;
    if (!api) { sec.classList.add("no-3d"); return; }
    sec.classList.add("is-3d");
    var bounds = [0, 0.07, 0.25, 0.41, 0.55, 0.70];
    var current = -1;
    function update() {
      var r = sec.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
      api.setProgress(p);
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
      var idx = 0;
      for (var i = 0; i < bounds.length; i++) if (p >= bounds[i]) idx = i;
      if (idx !== current) {
        current = idx;
        steps.forEach(function (s, i) { s.classList.toggle("is-on", i === idx); s.classList.toggle("is-done", i < idx); });
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- Diagrama de medidas del formulario ---------- */
  function initDiagram() {
    var form = $("[data-quote]"); if (!form) return;
    var aside = $(".quote-aside");
    var svgs = $$(".diagram svg[data-shape]", aside);
    var switches = $$(".diagram-switch button", aside);
    var panels = $$("[data-dims-panel]", form);
    function setShape(shape) {
      svgs.forEach(function (s) { s.style.display = s.getAttribute("data-shape") === shape ? "block" : "none"; });
      switches.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-shape") === shape ? "true" : "false"); });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-dims-panel") !== shape; });
      var r = form.querySelector("input[name='forma'][value='" + shape + "']");
      if (r) r.checked = true;
    }
    switches.forEach(function (b) { b.addEventListener("click", function () { setShape(b.getAttribute("data-shape")); }); });
    $$("input[name='forma']", form).forEach(function (r) { r.addEventListener("change", function () { setShape(r.value); }); });
    $$("[data-dim-input]", form).forEach(function (inp) {
      var key = inp.getAttribute("data-dim-input");
      var on = function (v) { $$(".diagram [data-dim='" + key + "']", aside).forEach(function (g) { g.classList.toggle("is-on", v); }); };
      inp.addEventListener("focus", function () { on(true); });
      inp.addEventListener("blur", function () { on(false); });
      inp.addEventListener("input", function () {
        $$(".diagram [data-dim='" + key + "'] .dim-v", aside).forEach(function (t) { t.textContent = inp.value ? inp.value + " mm" : ""; });
      });
    });
    setShape("cilindro");
  }

  /* ---------- Formulario de cotización ---------- */
  function initQuote() {
    $$("[data-quote]").forEach(function (form) {
      var ok = $(".form-ok", form.parentNode);
      var sel = form.querySelector("select[name='destino']");
      var nums = CFG.whatsapp || [];
      if (sel && !sel.options.length) {
        nums.forEach(function (n, i) { var o = document.createElement("option"); o.value = i; o.textContent = n.nombre; sel.appendChild(o); });
        if (nums.length < 2) sel.closest(".field").style.display = "none";
      }
      // Preselección desde la URL (?servicio=reacondicionar&tipo=aire)
      try {
        var q = new URLSearchParams(location.search);
        ["servicio", "tipo"].forEach(function (k) {
          var v = q.get(k); if (!v) return;
          var r = form.querySelector("input[name='" + k + "'][value='" + v + "']"); if (r) r.checked = true;
        });
      } catch (e) {}

      function val(n) { var el = form.elements[n]; if (!el) return ""; if (el.length && !el.tagName) { for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value; return ""; } return (el.value || "").trim(); }
      function label(n) { var el = form.querySelector("input[name='" + n + "']:checked"); return el ? el.getAttribute("data-label") || el.value : ""; }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = true;
        $$("[required]", form).forEach(function (inp) {
          var f = inp.closest(".field"); var bad = !inp.value.trim() || (inp.type === "email" && inp.value && !/^\S+@\S+\.\S+$/.test(inp.value));
          if (f) f.classList.toggle("is-invalid", bad);
          if (bad) valid = false;
        });
        var forma = val("forma") || "cilindro";
        var medidas = forma === "panel"
          ? ["Largo " + (val("largo") || "—"), "Ancho " + (val("ancho") || "—"), "Alto " + (val("alto_panel") || "—")]
          : ["Ø exterior " + (val("d_ext") || "—"), "Ø interior " + (val("d_int") || "—"), "Altura " + (val("altura") || "—")];
        var tieneMedidas = forma === "panel" ? (val("largo") || val("ancho")) : (val("d_ext") || val("altura"));
        if (!tieneMedidas && !val("codigo")) {
          valid = false;
          var fm = form.querySelector("[data-need-dims]"); if (fm) fm.classList.add("is-invalid");
        } else { var fm2 = form.querySelector("[data-need-dims]"); if (fm2) fm2.classList.remove("is-invalid"); }
        if (!valid) { var first = form.querySelector(".is-invalid input, .is-invalid select, .is-invalid"); if (first && first.scrollIntoView) first.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

        var lines = [
          "Hola Filcar, quiero cotizar un filtro (enviado desde filcar.cl):",
          "",
          "• Necesito: " + (label("servicio") || "—"),
          "• Tipo de filtro: " + (label("tipo") || "—"),
          "• Código / referencia: " + (val("codigo") || "no lo tengo"),
          "• Máquina o vehículo: " + (val("equipo") || "—"),
          "• Forma: " + (forma === "panel" ? "panel / rectangular" : "cilíndrico"),
          "• Medidas (mm): " + medidas.join(" · "),
          "• Cantidad: " + (val("cantidad") || "—"),
          "",
          "Nombre: " + val("nombre"),
          val("empresa") ? "Empresa: " + val("empresa") : null,
          "Teléfono: " + val("telefono"),
          val("email") ? "Correo: " + val("email") : null,
          val("comentario") ? "\nComentario: " + val("comentario") : null
        ].filter(function (l) { return l !== null; });
        var text = lines.join("\n");
        var dest = nums[parseInt(val("destino") || "0", 10)] || nums[0];
        var wa = dest ? waLink(dest.numero, text) : "";
        var mail = "mailto:" + (CFG.email || "") + "?subject=" + encodeURIComponent("Cotización de filtro — " + val("nombre")) + "&body=" + encodeURIComponent(text);

        // Envío al correo si hay un servicio configurado (ver config.js)
        if (CFG.formEndpoint) {
          var data = { subject: "Cotización web — " + val("nombre"), from_name: "Web Filcar", message: text, nombre: val("nombre"), telefono: val("telefono"), email: val("email") };
          if (CFG.formAccessKey) data.access_key = CFG.formAccessKey;
          fetch(CFG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) }).catch(function () {});
        }
        if (wa) window.open(wa, "_blank", "noopener");
        if (ok) {
          var aw = ok.querySelector("[data-ok-wa]"), am = ok.querySelector("[data-ok-mail]");
          if (aw) aw.href = wa; if (am) am.href = mail;
          ok.classList.add("is-on");
          ok.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
      $$("input, select, textarea", form).forEach(function (i) {
        i.addEventListener("input", function () { var f = i.closest(".field"); if (f) f.classList.remove("is-invalid"); });
      });
    });
  }

  /* ---------- Stock en bodega ---------- */
  function parseCSV(txt) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < txt.length; i++) {
      var c = txt[i];
      if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && txt[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    return rows.filter(function (r) { return r.join("").trim(); }).map(function (r) {
      var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || "").trim(); }); return o;
    });
  }
  /* ---------- Catálogo + pedido por WhatsApp ---------- */
  var TIPOS = { aire: "Filtro de aire", aceite: "Aceite / hidráulico", separador: "Separador", especial: "Especial" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function precioNum(p) { var x = parseInt(String(p == null ? "" : p).replace(/\D/g, ""), 10); return isNaN(x) || !x ? 0 : x; }
  function clp(n) { return "$" + n.toLocaleString("es-CL"); }
  function itemKey(it) { return (it.codigo || it.nombre).toLowerCase(); }

  var Pedido = (function () {
    var KEY = "filcar-pedido", list = [];
    try { list = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { list = []; }
    var subs = [];
    function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} subs.forEach(function (f) { f(); }); }
    return {
      list: function () { return list; },
      count: function () { return list.reduce(function (a, x) { return a + x.qty; }, 0); },
      add: function (it, n) {
        n = Math.max(1, parseInt(n, 10) || 1);
        var k = itemKey(it), f = list.filter(function (x) { return x.key === k; })[0];
        if (f) f.qty += n; else list.push({ key: k, nombre: it.nombre, codigo: it.codigo || "", precio: precioNum(it.precio), foto: it.foto || "", qty: n });
        save();
      },
      set: function (k, q) { list = list.filter(function (x) { if (x.key === k) x.qty = q; return x.qty > 0; }); save(); },
      clear: function () { list = []; save(); },
      on: function (f) { subs.push(f); }
    };
  })();

  /* ---------- Stock en vivo desde la planilla de Google (inventarioUrl) ---------- */
  var Vivo = (function () {
    var url = CFG.inventarioUrl, cbs = [], data = null, pend = false, KEY = "filcar-vivo";
    function flush() { cbs.splice(0).forEach(function (f) { try { f(data); } catch (e) {} }); }
    function get(cb) {
      if (!url || location.protocol.indexOf("http") !== 0) return;
      if (data) return cb(data);
      cbs.push(cb); if (pend) return; pend = true;
      try { var c = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (c && Date.now() - c.t < 60000) { data = c.d; return flush(); } } catch (e) {}
      fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.productos) return;
        data = j.productos;
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: data })); } catch (e) {}
        flush();
      }).catch(function () {});
    }
    function aplicar(it, d) {
      var v = d && it && d[it.slug]; if (!v) return it;
      if (v.u !== null && v.u !== undefined && v.u !== "") {
        it.unidades = v.u;
        it.stock = typeof v.u === "number" ? (v.u <= 0 ? "agotado" : v.u < 5 ? "pocas" : "disponible") : "disponible";
      }
      if (v.p) it.precio = v.p;
      if (v.f && (!it.foto || /sin-foto/.test(it.foto))) { it.foto = v.f; it.fotoVivo = true; }
      it.web = v.w !== false;
      return it;
    }
    function enviarPedido(list) {
      if (!url || !list.length) return;
      var body = JSON.stringify({ tipo: "pedido", items: list.map(function (x) { return { codigo: x.codigo, nombre: x.nombre, qty: x.qty }; }) });
      var firma = body, ultimo = "";
      try { ultimo = sessionStorage.getItem("filcar-ped-env") || ""; } catch (e) {}
      if (ultimo === firma) return; // mismo pedido enviado dos veces seguidas
      try { sessionStorage.setItem("filcar-ped-env", firma); } catch (e) {}
      try { if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }))) return; } catch (e) {}
      fetch(url, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: body }).catch(function () {});
    }
    return { get: get, aplicar: aplicar, enviarPedido: enviarPedido };
  })();
  function txtUnidades(it) {
    if (typeof it.unidades !== "number") return "Disponible en bodega";
    if (it.unidades <= 0) return "Agotado por ahora. Consúltanos: lo podemos conseguir o fabricar.";
    return it.unidades + (it.unidades === 1 ? " unidad disponible" : " unidades disponibles");
  }

  function fotoUrl(f) { return f ? (/^https?:/.test(f) ? f : "assets/img/" + f) : "assets/img/linea-filtros-industriales.webp"; }

  function initPedido() {
    if (document.querySelector(".pedido-bar")) return;
    var bar = document.createElement("div");
    bar.className = "pedido-bar"; bar.hidden = true;
    bar.innerHTML = '<button type="button" class="pedido-open"><span class="pedido-n">0</span> <span class="pedido-lbl">filtros en tu pedido</span> <b>Ver pedido</b></button>';
    var panel = document.createElement("aside");
    panel.className = "pedido-panel"; panel.setAttribute("aria-label", "Tu pedido"); panel.hidden = true;
    panel.innerHTML = '<div class="pedido-head"><h2>Tu pedido</h2><button type="button" class="pedido-close" aria-label="Cerrar">×</button></div>' +
      '<ul class="pedido-list"></ul><div class="pedido-foot"><p class="pedido-total"></p>' +
      '<a class="btn btn--wa pedido-send" target="_blank" rel="noopener">Enviar pedido por WhatsApp</a>' +
      '<button type="button" class="pedido-clear">Vaciar pedido</button>' +
      '<p class="note">Te confirmamos stock, precio final y despacho por WhatsApp. No se cobra nada en la web.</p></div>';
    document.body.appendChild(bar); document.body.appendChild(panel);
    var hb = document.createElement("button");
    hb.type = "button"; hb.className = "pedido-header"; hb.setAttribute("aria-label", "Ver tu pedido");
    hb.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg><span class="pedido-hn">0</span>';
    var tog = document.querySelector(".site-header .menu-toggle");
    if (tog) tog.parentNode.insertBefore(hb, tog);
    hb.addEventListener("click", function () { open(true); });
    var listEl = panel.querySelector(".pedido-list");
    function open(v) { panel.hidden = !v; document.documentElement.classList.toggle("pedido-abierto", !!v); }
    bar.querySelector(".pedido-open").addEventListener("click", function () { open(true); });
    panel.querySelector(".pedido-close").addEventListener("click", function () { open(false); });
    panel.querySelector(".pedido-send").addEventListener("click", function () { Vivo.enviarPedido(Pedido.list()); });
    panel.querySelector(".pedido-clear").addEventListener("click", function () { Pedido.clear(); open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
    listEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]"); if (!b) return;
      var it = Pedido.list().filter(function (x) { return x.key === b.getAttribute("data-k"); })[0]; if (!it) return;
      Pedido.set(it.key, it.qty + parseInt(b.getAttribute("data-q"), 10));
    });
    function render() {
      var l = Pedido.list(), n = Pedido.count();
      bar.hidden = !n; document.documentElement.classList.toggle("hay-pedido", !!n);
      bar.querySelector(".pedido-n").textContent = n;
      hb.querySelector(".pedido-hn").textContent = n; hb.classList.toggle("has", !!n);
      bar.hidden = !n || !document.querySelector("[data-stock]");
      bar.querySelector(".pedido-lbl").textContent = n === 1 ? "filtro en tu pedido" : "filtros en tu pedido";
      if (!n) { listEl.innerHTML = '<li class="pedido-vacio">Tu pedido está vacío. Agrega filtros desde el <a href="stock.html">catálogo</a>.</li>'; }
      if (n) listEl.innerHTML = l.map(function (x) {
        return '<li><img src="' + esc(fotoUrl(x.foto)) + '" alt="" width="64" height="64"><div><b>' + esc(x.nombre) + '</b>' +
          (x.codigo ? '<small>Cód. ' + esc(x.codigo) + '</small>' : '') +
          '<small>' + (x.precio ? clp(x.precio * x.qty) + ' c/IVA' : 'Precio a consultar') + '</small></div>' +
          '<div class="qty"><button type="button" data-q="-1" data-k="' + esc(x.key) + '" aria-label="Quitar uno">−</button><span>' + x.qty + '</span><button type="button" data-q="1" data-k="' + esc(x.key) + '" aria-label="Agregar uno">+</button></div></li>';
      }).join("");
      var conPrecio = l.filter(function (x) { return x.precio; }), total = conPrecio.reduce(function (a, x) { return a + x.precio * x.qty; }, 0);
      panel.querySelector(".pedido-total").innerHTML = total ? "Total referencial: <b>" + clp(total) + "</b> c/IVA" + (conPrecio.length < l.length ? " + productos a consultar" : "") : "";
      var lines = ["Hola Filcar, quiero cotizar este pedido:", ""].concat(l.map(function (x) {
        return "• " + x.qty + " × " + x.nombre + (x.codigo ? " (cód. " + x.codigo + ")" : "") + (x.precio ? " — " + clp(x.precio) + " c/u" : "");
      }));
      if (total) lines.push("", "Total referencial: " + clp(total) + " c/IVA");
      lines.push("", "¿Me confirman stock y despacho?");
      var num = (CFG.whatsapp && CFG.whatsapp[0]) ? CFG.whatsapp[0].numero : "";
      panel.querySelector(".pedido-send").href = waLink(num, lines.join("\n"));
    }
    Pedido.on(render); render();
  }

  function initStock() {
    var grids = $$("[data-stock]"); if (!grids.length) return;
    initPedido();
    var search = $("[data-stock-search]"), filters = $$("input[name='stock-tipo']");
    var items = (window.__BODEGA__ || []).concat((window.__STOCK__ || {}).items || []);
    var q = new URLSearchParams(location.search).get("tipo");
    if (q) filters.forEach(function (f) { f.checked = f.value === q; });
    var qs = new URLSearchParams(location.search).get("q");
    if (qs && search) search.value = qs;
    function card(it, i) {
      var st = (it.stock || "consultar").toLowerCase();
      var stTxt = st === "disponible" ? "En bodega" : st === "pocas" ? "Pocas unidades" : "";
      var p = precioNum(it.precio);
      var agotado = st === "agotado";
      var href = it.slug ? it.slug + ".html" : "";
      var eqs = (it.equivalencias || []).filter(function (x) { return x.marca; });
      var eqTxt = eqs.slice(0, 3).map(function (x) { return x.marca + " " + x.codigo; }).join(", ") + (eqs.length > 3 ? " y " + (eqs.length - 3) + " más" : "");
      var und = typeof it.unidades === "number" ? it.unidades + (it.unidades === 1 ? " unidad" : " unidades") : "";
      return '<article class="stock-card' + (agotado ? ' is-agotado' : '') + '">' +
        (href ? '<a class="ph" href="' + esc(href) + '"><img src="' + esc(fotoUrl(it.foto)) + '" alt="' + esc(it.nombre) + '" loading="lazy" width="300" height="300"><span class="quick">Ver ficha</span></a>'
              : '<button type="button" class="ph" data-quick="' + i + '" aria-label="Vista rápida: ' + esc(it.nombre) + '"><img src="' + esc(fotoUrl(it.foto)) + '" alt="' + esc(it.nombre) + '" loading="lazy" width="300" height="300"><span class="quick">Vista rápida</span></button>') +
        '<div class="body"><span class="brand">' + esc(it.fabricante || it.marca || "Filcar") + (und ? ' · <i class="avail ' + st + '">' + und + '</i>' : stTxt ? ' · <i class="avail ' + st + '">' + stTxt + '</i>' : '') + '</span>' +
        (it.codigo && !it.slug ? '<span class="cod">Cód. ' + esc(it.codigo) + '</span>' : '') +
        '<h3>' + (href ? '<a href="' + esc(href) + '">' + esc(it.nombre) + '</a>' : esc(it.nombre)) + '</h3>' +
        (eqTxt ? '<span class="eq-mini">Equivale a: ' + esc(eqTxt) + '</span>' : '<span class="meta">' + esc([TIPOS[it.tipo] || it.tipo, it.aplicacion].filter(Boolean).join(" · ")) + '</span>') +
        '<span class="price">' + (p ? clp(p) + ' <small>c/IVA</small>' : '<span class="ask">Precio a consultar</span>') + '</span>' +
        (agotado ? '<button type="button" class="btn add is-off" disabled>Agotado</button>' :
          '<div class="qtyrow"><div class="qty"><button type="button" data-step="-1" aria-label="Menos">−</button><input type="number" min="1" value="1" aria-label="Cantidad" inputmode="numeric"><button type="button" data-step="1" aria-label="Más">+</button></div></div>' +
          '<button type="button" class="btn btn--blue add" data-add="' + i + '">Agregar al pedido</button>') +
        '</div></article>';
    }
    var qd;
    function quick(it, i) {
      if (!qd) {
        qd = document.createElement("div"); qd.className = "quick-view"; qd.hidden = true;
        qd.innerHTML = '<div class="qv-box" role="dialog" aria-modal="true"><button type="button" class="qv-close" aria-label="Cerrar">×</button><div class="qv-body"></div></div>';
        document.body.appendChild(qd);
        qd.addEventListener("click", function (e) { if (e.target === qd || e.target.closest(".qv-close")) { qd.hidden = true; document.documentElement.classList.remove("qv-open"); } });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && qd) { qd.hidden = true; document.documentElement.classList.remove("qv-open"); } });
        qd.addEventListener("click", function (e) {
          var st = e.target.closest("[data-step]");
          if (st) { var inp = qd.querySelector(".qty input"); inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + parseInt(st.getAttribute("data-step"), 10)); }
          var b = e.target.closest("[data-qadd]");
          if (b) { Pedido.add(items[+b.getAttribute("data-qadd")], qd.querySelector(".qty input").value); b.textContent = "Agregado ✓"; setTimeout(function () { qd.hidden = true; document.documentElement.classList.remove("qv-open"); }, 700); }
        });
      }
      var p = precioNum(it.precio), st = (it.stock || "consultar").toLowerCase(), agotado = st === "agotado";
      var stTxt = st === "disponible" ? "En bodega" : st === "pocas" ? "Pocas unidades" : agotado ? "Agotado" : "Consultar disponibilidad";
      var num = (CFG.whatsapp && CFG.whatsapp[0]) ? CFG.whatsapp[0].numero : "";
      qd.querySelector(".qv-body").innerHTML =
        '<div class="qv-img"><img src="' + esc(fotoUrl(it.foto)) + '" alt="' + esc(it.nombre) + '"></div>' +
        '<div class="qv-info"><span class="brand">' + esc(it.fabricante || it.marca || "Filcar") + '</span>' +
        '<h3>' + esc(it.nombre) + '</h3>' +
        (it.codigo ? '<p class="cod">Código: <b>' + esc(it.codigo) + '</b></p>' : '') +
        '<dl><dt>Tipo</dt><dd>' + esc(TIPOS[it.tipo] || it.tipo || "—") + '</dd>' + (it.aplicacion ? '<dt>Aplicación</dt><dd>' + esc(it.aplicacion) + '</dd>' : '') + '<dt>Disponibilidad</dt><dd>' + stTxt + '</dd></dl>' +
        '<p class="price">' + (p ? clp(p) + ' <small>IVA incluido</small>' : '<span class="ask">Precio a consultar</span>') + '</p>' +
        (agotado ? '<button type="button" class="btn add is-off" disabled>Agotado</button>' :
          '<div class="qtyrow"><div class="qty"><button type="button" data-step="-1" aria-label="Menos">−</button><input type="number" min="1" value="1" aria-label="Cantidad"><button type="button" data-step="1" aria-label="Más">+</button></div>' +
          '<button type="button" class="btn btn--blue add" data-qadd="' + i + '">Agregar al pedido</button></div>') +
        '<a class="qv-wa" target="_blank" rel="noopener" href="' + esc(waLink(num, "Hola Filcar, consulto por: " + it.nombre + (it.codigo ? " (cód. " + it.codigo + ")" : ""))) + '">Consultar por WhatsApp</a></div>';
      qd.hidden = false; document.documentElement.classList.add("qv-open");
    }
    function render() {
      var term = (search && search.value || "").toLowerCase().trim();
      var tn = term.toUpperCase().replace(/[^A-Z0-9]/g, "");
      var tipoSel = (filters.filter(function (f) { return f.checked; })[0] || {}).value || "todos";
      grids.forEach(function (grid) {
        var fixed = grid.getAttribute("data-stock-tipo");
        var tipo = fixed || tipoSel;
        var html = items.map(function (it, i) {
          if (tipo !== "todos" && it.tipo !== tipo) return "";
          if (!fixed && term) {
            var txt = [it.nombre, it.codigo, it.aplicacion, it.tipo, it.fabricante, it.marca, it.refMarca].join(" ").toLowerCase();
            var porCodigo = tn.length >= 3 && it.buscar && it.buscar.indexOf(tn) >= 0;
            if (txt.indexOf(term) < 0 && !porCodigo) return "";
          }
          return card(it, i);
        }).join("");
        grid.innerHTML = html || '<div class="stock-empty">No encontramos ese filtro en la lista publicada. Lo más probable es que lo tengamos o lo fabriquemos.' + (search && search.value ? ' <a class="btn btn--wa" target="_blank" rel="noopener" href="' + esc(waLink((CFG.whatsapp && CFG.whatsapp[0]) ? CFG.whatsapp[0].numero : "", "Hola Filcar, busco el filtro: " + search.value)) + '">Consultar «' + esc(search.value) + '» por WhatsApp</a>' : '') + '</div>';
      });
    }
    grids.forEach(function (grid) {
      grid.addEventListener("click", function (e) {
        var st = e.target.closest("[data-step]");
        if (st) { var inp = st.parentNode.querySelector("input"); inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + parseInt(st.getAttribute("data-step"), 10)); return; }
        var qv = e.target.closest("[data-quick]");
        if (qv) { quick(items[+qv.getAttribute("data-quick")], +qv.getAttribute("data-quick")); return; }
        var b = e.target.closest("[data-add]"); if (!b) return;
        var qi = b.closest(".stock-card").querySelector(".qty input");
        Pedido.add(items[+b.getAttribute("data-add")], qi ? qi.value : 1);
        if (qi) qi.value = 1;
        b.textContent = "Agregado ✓"; b.classList.add("is-added");
        setTimeout(function () { b.textContent = "Agregar al pedido"; b.classList.remove("is-added"); }, 1400);
      });
    });
    if (search) search.addEventListener("input", render);
    filters.forEach(function (f) { f.addEventListener("change", render); });
    render();
    Vivo.get(function (d) {
      items.forEach(function (it) { Vivo.aplicar(it, d); });
      items = items.filter(function (it) { return it.web !== false; });
      render();
    });
    if (CFG.stockCsvUrl && location.protocol.indexOf("http") === 0) {
      fetch(CFG.stockCsvUrl, { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
        var rows = parseCSV(t); if (rows.length) { items = rows; render(); }
      }).catch(function () {});
    }
  }

  /* ---------- Ficha de producto (filtro-*.html) ---------- */
  function initFicha() {
    var f = $("[data-ficha]"); if (!f) return;
    initPedido();
    var slug = f.getAttribute("data-ficha");
    var it = (window.__BODEGA__ || []).filter(function (x) { return x.slug === slug; })[0]; if (!it) return;
    var main = $(".ficha-foto img", f);
    $$(".ficha-thumbs button", f).forEach(function (b) {
      b.addEventListener("click", function () {
        main.src = b.getAttribute("data-src");
        $$(".ficha-thumbs button", f).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
    var inp = $(".qty input", f);
    $$("[data-step]", f).forEach(function (b) { b.addEventListener("click", function () { inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + parseInt(b.getAttribute("data-step"), 10)); }); });
    var add = $("[data-ficha-add]", f);
    Vivo.get(function (d) {
      Vivo.aplicar(it, d);
      var st = $(".ficha-stock", f), pr = $(".ficha-precio", f);
      if (st) { st.className = "ficha-stock is-" + it.stock; st.textContent = txtUnidades(it); }
      if (pr && precioNum(it.precio)) pr.innerHTML = clp(precioNum(it.precio)) + " <small>IVA incluido</small>";
      if (it.fotoVivo && main) main.src = it.foto;
    });
    if (add) add.addEventListener("click", function () {
      Pedido.add(it, inp ? inp.value : 1);
      add.textContent = "Agregado ✓"; add.classList.add("is-added");
      setTimeout(function () { add.textContent = "Agregar al pedido"; add.classList.remove("is-added"); }, 1400);
    });
  }

  /* ---------- Portada: "En bodega ahora" con stock en vivo ---------- */
  function initRail() {
    var cards = $$(".pcard[data-slug]"); if (!cards.length) return;
    Vivo.get(function (d) {
      cards.forEach(function (c) {
        var it = Vivo.aplicar({ slug: c.getAttribute("data-slug") }, d), s = $(".pcard-stock", c);
        if (it.web === false) { c.hidden = true; return; }
        var im = $(".pcard-ph img", c); if (it.fotoVivo && im) { im.src = it.foto; im.removeAttribute("srcset"); }
        if (s && typeof it.unidades === "number") { s.lastChild.textContent = it.unidades > 0 ? it.unidades + " u. en bodega" : "Agotado por ahora"; c.classList.toggle("is-agotado", it.unidades <= 0); }
      });
    });
  }

  /* ---------- Año del pie ---------- */
  function initYear() { $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); }); }

  function boot() {
    safe(initHeader, "header");
    safe(initNav, "nav");
    safe(initProgress, "progress");
    safe(initReveal, "reveal");
    safe(initCount, "count");
    safe(initTilt, "tilt");
    safe(initMagnetic, "magnetic");
    safe(initHero3D, "hero3d");
    safe(initStory, "story");
    safe(initDiagram, "diagram");
    safe(initQuote, "quote");
    safe(initStock, "stock");
    safe(initPedido, "pedido");
    safe(initFicha, "ficha");
    safe(initRail, "rail");
    safe(initYear, "year");
    safe(initCopy, "copy");
    safe(initSlides, "slides");
    safe(initSectors, "sectors");
    safe(initWelcome, "welcome");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
