// Ζωντανός χάρτης της Σύρου (αρχική και «Ποιοι είμαστε").
// Σωματίδια σε canvas που μαζεύονται στο σχήμα του νησιού (OpenStreetMap, ODbL), απομακρύνονται από το ποντίκι ή το δάχτυλο
// και ανάβουν χρυσά κοντά του. Περιοχές και χωριά είναι κανονικοί σύνδεσμοι στο SVG: δουλεύουν με ποντίκι, αφή, πληκτρολόγιο
// και χωρίς JavaScript (τότε φαίνεται το γεμάτο περίγραμμα). Hover/εστίαση: φωτίζεται, δείχνει όνομα και κείμενο, ζουμ.
// DPR έως 1,5 στο κινητό, σχεδίαση μόνο όταν ο χάρτης φαίνεται, τίποτα με «λιγότερη κίνηση».
"use strict";
(function () {
  var d = document, xartes = [].slice.call(d.querySelectorAll("[data-xartis]"));
  if (!xartes.length) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var site = d.querySelector('script[src$="assets/site.js"]');
  var BASE = site ? site.getAttribute("src").replace(/assets\/site\.js$/, "") : "/";
  var dedomena = fetch(BASE + "assets/xartis-simeia.json").then(function (r) { return r.json(); });

  xartes.forEach(function (box) {
    var svg = box.querySelector("svg"), skini = box.querySelector(".xartis-skini"), etiketa = box.querySelector(".etiketa");
    var perioxes = [].slice.call(box.querySelectorAll(".perioxi"));

    // ---------- Περιοχές και χωριά: φως, κείμενο, ζουμ ----------
    var trexousa = box.querySelector(".perioxi.energi");
    function energopoiise(a, zoum) {
      if (trexousa) trexousa.classList.remove("energi");
      trexousa = a; a.classList.add("energi");
      etiketa.querySelector("strong").textContent = a.querySelector("text").textContent;
      etiketa.querySelector("p").textContent = a.getAttribute("data-lead");
      var link = etiketa.querySelector("a");
      link.href = a.getAttribute("href");
      link.textContent = a.getAttribute("data-linktext");
      d.querySelectorAll(".dialexte .tsip").forEach(function (t) { t.toggleAttribute("aria-current", t.getAttribute("href") === a.getAttribute("href") && !a.classList.contains("xorio")); });
      if (zoum && !reduce && !box.classList.contains("xartis-stili")) {
        var vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
        var s = Math.min(r.width / vb.width, r.height / vb.height);
        var ox = (r.width - vb.width * s) / 2, oy = (r.height - vb.height * s) / 2;
        var x = ox + (+a.getAttribute("data-x") - vb.x) * s, y = oy + (+a.getAttribute("data-y") - vb.y) * s;
        skini.style.setProperty("--zx", x + "px"); skini.style.setProperty("--zy", y + "px");
        skini.classList.add("zoum");
      }
    }
    perioxes.forEach(function (a) {
      a.addEventListener("pointerenter", function () { energopoiise(a, true); });
      a.addEventListener("focus", function () { energopoiise(a, true); });
    });
    box.addEventListener("pointerleave", function () { skini.classList.remove("zoum"); });
    svg.addEventListener("focusout", function (e) { if (!svg.contains(e.relatedTarget)) skini.classList.remove("zoum"); });
    // Η λίστα «Διαλέξτε περιοχή» φωτίζει την περιοχή στον χάρτη όταν περνάτε από πάνω (το κλικ ανοίγει τη σελίδα).
    d.querySelectorAll(".dialexte .tsip").forEach(function (t) {
      t.addEventListener("pointerenter", function () {
        var a = perioxes.filter(function (p) { return p.getAttribute("href") === t.getAttribute("href") && !p.classList.contains("xorio"); })[0];
        if (a) energopoiise(a, true);
      });
      t.addEventListener("pointerleave", function () { skini.classList.remove("zoum"); });
    });

    // ---------- Σωματίδια ----------
    var cv = d.createElement("canvas"); cv.setAttribute("aria-hidden", "true");
    if (!cv.getContext) return;
    var ctx = cv.getContext("2d"), pts = null, W = 0, Hh = 0, dpr = 1, scale = 1, offx = 0, offy = 0;
    var ptr = { x: -9999, y: -9999, on: false }, trexei = false, fainetai = false, t0 = 0;
    dedomena.then(function (data) {
      var vb = svg.viewBox.baseVal;
      pts = data.pts.map(function (p) {
        var a = Math.random() * Math.PI * 2, rr = 8 + Math.random() * 70;
        return { tx: p[0] - vb.x, ty: p[1] - vb.y, x: p[0] - vb.x + Math.cos(a) * rr, y: p[1] - vb.y + Math.sin(a) * rr,
                 vx: 0, vy: 0, r: 1.2 + Math.random() * 1.1, f: Math.random() * 6.28 };
      });
      if (reduce) pts.forEach(function (p) { p.x = p.tx; p.y = p.ty; });
      skini.insertBefore(cv, svg);
      megethos();
      box.classList.add("zontano");
      ksekina();
    }).catch(function () {});

    function megethos() {
      if (!pts) return;
      var r = skini.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 900 ? 1.5 : 2);
      W = r.width; Hh = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
      scale = Math.min(W / vb.width, Hh / vb.height);
      offx = (W - vb.width * scale) / 2; offy = (Hh - vb.height * scale) / 2;
      if (reduce || !trexei) sxediase(performance.now());
    }
    var platos = innerWidth;
    addEventListener("resize", function () { if (innerWidth !== platos) { platos = innerWidth; megethos(); } });

    function sxediase(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, Hh);
      var t = (now - t0) / 1000, px = (ptr.x - offx) / scale, py = (ptr.y - offy) / scale, R = 46, R2 = R * R;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) {
          var ax = (p.tx - p.x) * .045, ay = (p.ty - p.y) * .045;
          if (ptr.on) {
            var dx = p.x - px, dy = p.y - py, dd = dx * dx + dy * dy;
            if (dd < R2 && dd > .01) { var f = (1 - dd / R2) * 2.4, m = Math.sqrt(dd); ax += dx / m * f; ay += dy / m * f; }
          }
          p.vx = (p.vx + ax) * .82; p.vy = (p.vy + ay) * .82;
          p.x += p.vx; p.y += p.vy;
        }
        var kontos = ptr.on ? Math.max(0, 1 - Math.sqrt((p.x - px) * (p.x - px) + (p.y - py) * (p.y - py)) / 70) : 0;
        var lampsi = reduce ? .7 : .58 + .2 * Math.sin(t * 1.3 + p.f);
        ctx.fillStyle = kontos > .05 ? "rgba(224,169,59," + (.55 + kontos * .45).toFixed(2) + ")" : "rgba(23,59,54," + lampsi.toFixed(2) + ")";
        var s = (p.r + kontos * 1.2) * scale * 1.1;
        ctx.fillRect(offx + p.x * scale - s / 2, offy + p.y * scale - s / 2, s, s);
      }
    }
    function vrogxos(now) {
      if (!fainetai || reduce) { trexei = false; return; }
      sxediase(now);
      requestAnimationFrame(vrogxos);
    }
    function ksekina() {
      if (reduce) { sxediase(performance.now()); return; }
      if (!trexei && fainetai) { trexei = true; t0 = t0 || performance.now(); requestAnimationFrame(vrogxos); }
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { fainetai = es[0].isIntersecting; if (pts) ksekina(); }).observe(box);
    } else { fainetai = true; }
    function thesi(e) { var r = skini.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; }
    skini.addEventListener("pointermove", thesi, { passive: true });
    skini.addEventListener("pointerdown", thesi, { passive: true });
    skini.addEventListener("pointerleave", function () { ptr.on = false; });
    skini.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") setTimeout(function () { ptr.on = false; }, 400); });
  });
})();
