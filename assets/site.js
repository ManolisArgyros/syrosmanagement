// syrosmanagement.gr: κοινή διάδραση σε όλες τις σελίδες (προσαρμογή των kinisi.js και eksypna.js του hestia-labs).
// Χωρίς JavaScript όλα μένουν στατικά και διαβάζονται κανονικά. Με «λιγότερη κίνηση» δεν κινείται τίποτα.
//  1. Κεφαλίδα: σκιά στην κύλιση, κουμπί «Μενού» στο κινητό, γραμμή προόδου ανάγνωσης.
//  2. Κάρτες με φως που ακολουθεί τον κέρσορα και ελαφριά κλίση· στην αφή ανάβει η κάρτα στο κέντρο της οθόνης.
//  3. Parallax στις φωτογραφίες με data-parallax.
//  4. Αναζήτηση σε όλο το site (κουμπί, Ctrl+K, «/»), χωρίς τόνους, με ευρετήριο που φτιάχνει το build.py.
//  5. Υπομενού: φωτίζεται η ενότητα που διαβάζετε. Σύνδεσμος με # ανοίγει την ερώτηση που κρύβει το περιεχόμενο.
//  6. Κοινοποίηση με το μενού της συσκευής, «επιστροφή στην αρχή», κάτω μπάρα στο κινητό.
"use strict";
(function () {
  var d = document, html = d.documentElement, en = html.lang === "en";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var leptos = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var T = en ? { menu: "Menu", close: "Close", res1: " result", resN: " results", none: "Nothing found for “{q}”. Try another word.",
                 na: "Search is not available right now.", copied: "Link copied.", top: "Back to top" }
             : { menu: "Μενού", close: "Κλείσιμο", res1: " αποτέλεσμα", resN: " αποτελέσματα", none: "Δεν βρέθηκε κάτι για «{q}». Δοκιμάστε μια άλλη λέξη.",
                 na: "Η αναζήτηση δεν είναι διαθέσιμη αυτή τη στιγμή.", copied: "Ο σύνδεσμος αντιγράφηκε.", top: "Επιστροφή στην αρχή της σελίδας" };
  html.classList.add("js");
  // Βάση των διευθύνσεων: "/" στο κανονικό site, σχετική (π.χ. "../") στην προεπισκόπηση.
  var me = d.querySelector('script[src$="assets/site.js"]'), BASE = me ? me.getAttribute("src").replace(/assets\/site\.js$/, "") : "/";
  var syndesmos = function (u) {
    if (BASE === "/") return u;
    var p = u.replace(/^\//, ""), hash = "", i = p.indexOf("#");
    if (i >= 0) { hash = p.slice(i); p = p.slice(0, i); }
    return BASE + p + "index.html" + hash;
  };

  // ---------- 1. Κεφαλίδα, μενού, πρόοδος ----------
  var kef = d.querySelector(".kefalida"), proodos = d.querySelector(".proodos");
  var menouK = d.querySelector(".menou-koumpi"), menou = d.getElementById("kyrio-menou");
  var mbar = d.querySelector(".mbar"), pano = null;
  if (d.documentElement.scrollHeight > innerHeight * 3) {
    pano = d.createElement("button"); pano.type = "button"; pano.className = "pano"; pano.setAttribute("aria-label", T.top);
    pano.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    pano.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); var m = d.getElementById("main"); if (m) m.focus({ preventScroll: true }); });
    d.body.appendChild(pano);
  }
  var tick = false;
  function kylisi() {
    tick = false;
    var y = scrollY, h = html.scrollHeight - innerHeight;
    if (kef) kef.classList.toggle("kylisi", y > 8);
    if (proodos) proodos.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (pano) pano.classList.toggle("on", y > innerHeight * 1.5);
    if (mbar) mbar.classList.toggle("on", y > innerHeight * .8);
    parallax();
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(kylisi); } }, { passive: true });
  if (menouK && menou) {
    var kleise = function (estiasi) { menou.classList.remove("anoixto"); menouK.setAttribute("aria-expanded", "false"); menouK.querySelector(".menou-keimeno").textContent = T.menu; if (estiasi) menouK.focus(); };
    menouK.addEventListener("click", function () {
      var anoixto = menou.classList.toggle("anoixto");
      menouK.setAttribute("aria-expanded", anoixto ? "true" : "false");
      menouK.querySelector(".menou-keimeno").textContent = anoixto ? T.close : T.menu;
      if (anoixto) { var a = menou.querySelector("a"); if (a) a.focus(); }
    });
    menou.addEventListener("click", function (e) { if (e.target.closest("a")) kleise(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && menou.classList.contains("anoixto")) kleise(true); });
  }

  // ---------- 2. Κάρτες: φως, κλίση, κέντρο οθόνης στην αφή ----------
  var kartes = [].slice.call(d.querySelectorAll(".fos"));
  kartes.forEach(function (k) {
    k.addEventListener("pointermove", function (e) {
      var r = k.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      k.style.setProperty("--mx", x + "px"); k.style.setProperty("--my", y + "px");
      if (leptos && !reduce && k.hasAttribute("data-tilt")) {
        var rx = (y / r.height - .5) * -4, ry = (x / r.width - .5) * 5;
        k.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      }
    });
    k.addEventListener("pointerleave", function () { k.style.transform = ""; });
  });
  if (!leptos && "IntersectionObserver" in window) {
    // Στην αφή δεν υπάρχει «hover»: ανάβει η κάρτα ή η φωτογραφία που περνά από το κέντρο της οθόνης.
    var kentro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("sto-kentro", e.isIntersecting); });
    }, { rootMargin: "-42% 0px -42% 0px" });
    d.querySelectorAll(".fos, .foto, .photo, .akinito").forEach(function (k) { kentro.observe(k); });
  }

  // ---------- 3. Parallax ----------
  var px = reduce ? [] : [].slice.call(d.querySelectorAll("[data-parallax]"));
  function parallax() {
    for (var i = 0; i < px.length; i++) {
      var r = px[i].getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      var t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      px[i].style.setProperty("--py", (t * -28).toFixed(1) + "px");
    }
  }
  kylisi();

  // ---------- 4. Αναζήτηση ----------
  var dlg = d.querySelector("[data-evresi]");
  if (dlg && typeof dlg.showModal === "function") {
    var pedio = dlg.querySelector("input"), lista = dlg.querySelector("[data-evresi-lista]");
    var katastasi = dlg.querySelector(".evresi-katastasi"), protaseis = dlg.querySelector("[data-evresi-protaseis]");
    var fortosi = null, epilegmeno = -1;
    var norm = function (t) { return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ς/g, "σ"); };
    var fortose = function () {
      if (window.EVRESI) return Promise.resolve();
      if (!fortosi) fortosi = new Promise(function (ok, la) {
        var s = d.createElement("script"); s.src = BASE + "assets/evresi-" + (en ? "en" : "el") + ".js"; s.onload = ok; s.onerror = la; d.head.appendChild(s);
      });
      return fortosi;
    };
    var deixe = function () {
      var q = norm(pedio.value).trim(), lekseis = q.split(/\s+/).filter(Boolean), apotel = [];
      lista.textContent = ""; epilegmeno = -1;
      protaseis.hidden = lekseis.length > 0;
      if (!lekseis.length || !window.EVRESI) { katastasi.textContent = ""; return; }
      window.EVRESI.forEach(function (it) {
        var t = norm(it.t), s = norm(it.s + " " + it.k), v = 0;
        for (var i = 0; i < lekseis.length; i++) {
          var l = lekseis[i];
          if (t.indexOf(l) === 0) v += 6; else if (t.indexOf(" " + l) >= 0) v += 5; else if (t.indexOf(l) >= 0) v += 3;
          else if (s.indexOf(l) >= 0) v += 1; else return;
        }
        if (!/#/.test(it.u)) v += .5;
        apotel.push([v, it]);
      });
      apotel.sort(function (a, b) { return b[0] - a[0]; });
      apotel.slice(0, 8).forEach(function (x, i) {
        var it = x[1], li = d.createElement("li"), a = d.createElement("a"), t = d.createElement("strong"), s = d.createElement("small");
        a.href = syndesmos(it.u); a.id = "evresi-" + i; t.textContent = it.t; s.textContent = it.k + (it.s ? " · " + it.s : "");
        a.appendChild(t); a.appendChild(s); a.addEventListener("click", function () { dlg.close(); });
        li.appendChild(a); lista.appendChild(li);
      });
      var n = Math.min(apotel.length, 8);
      katastasi.textContent = n ? n + (n === 1 ? T.res1 : T.resN) : T.none.replace("{q}", pedio.value.trim());
    };
    var epilogi = function (i) {
      var links = lista.querySelectorAll("a"); if (!links.length) return;
      links.forEach(function (a) { a.removeAttribute("aria-selected"); });
      epilegmeno = (i + links.length) % links.length; links[epilegmeno].setAttribute("aria-selected", "true"); links[epilegmeno].focus();
    };
    var anoixe = function (arxiko) {
      if (dlg.open) return;
      if (typeof arxiko === "string") pedio.value = arxiko;
      dlg.showModal(); pedio.focus(); pedio.select();
      fortose().then(deixe, function () { katastasi.textContent = T.na; });
    };
    d.querySelectorAll("[data-evresi-anoigma]").forEach(function (b) { b.addEventListener("click", function () { anoixe(); }); });
    d.querySelectorAll("form[data-evresi-forma]").forEach(function (f) {
      f.addEventListener("submit", function (e) { e.preventDefault(); anoixe(f.querySelector("input").value); });
    });
    dlg.querySelector("[data-evresi-kleisimo]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    pedio.addEventListener("input", deixe);
    protaseis.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { pedio.value = b.textContent; deixe(); pedio.focus(); }); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); dlg.close(); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); epilogi(epilegmeno + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (epilegmeno <= 0) { epilegmeno = -1; pedio.focus(); } else epilogi(epilegmeno - 1); }
      else if (e.key === "Enter" && d.activeElement === pedio) { var a = lista.querySelector("a"); if (a) { e.preventDefault(); a.click(); } }
    });
    d.addEventListener("keydown", function (e) {
      var grafei = /^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement.tagName) || d.activeElement.isContentEditable;
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); anoixe(); }
      else if (e.key === "/" && !grafei && !dlg.open && !d.querySelector("dialog[open]")) { e.preventDefault(); anoixe(); }
    });
  } else {
    d.querySelectorAll("[data-evresi-anoigma]").forEach(function (b) { b.hidden = true; });
  }

  // ---------- 5. Υπομενού και # που ανοίγει ερώτηση ----------
  var ypo = d.querySelector(".ypomenou");
  if (ypo && "IntersectionObserver" in window) {
    var links = {}, energo = null;
    ypo.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = links[e.target.id]; if (!a || a === energo) return;
        if (energo) { energo.classList.remove("energo"); energo.removeAttribute("aria-current"); }
        energo = a; a.classList.add("energo"); a.setAttribute("aria-current", "location");
        var p = ypo.querySelector(".plaisio");
        if (p.scrollWidth > p.clientWidth) p.scrollTo({ left: p.scrollLeft + a.getBoundingClientRect().left - p.getBoundingClientRect().left - 24, behavior: reduce ? "auto" : "smooth" });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(links).forEach(function (id) { var el = d.getElementById(id); if (el) obs.observe(el); });
    addEventListener("scroll", function () {
      if (energo && scrollY < innerHeight * .3) { energo.classList.remove("energo"); energo.removeAttribute("aria-current"); energo = null; ypo.querySelector(".plaisio").scrollTo({ left: 0 }); }
    }, { passive: true });
  }
  function anoixeHash() {
    if (!location.hash || location.hash.length < 2) return;
    var el = null; try { el = d.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (x) { return; }
    if (!el) return;
    var det = el.tagName === "DETAILS" ? el : el.closest("details");
    if (det && !det.open) { det.open = true; setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 30); }
  }
  addEventListener("hashchange", anoixeHash); anoixeHash();

  // ---------- 6. Κοινοποίηση ----------
  d.querySelectorAll("[data-moirasou]").forEach(function (b) {
    var minima = b.parentElement.querySelector(".moirasou-minima");
    b.addEventListener("click", function () {
      var dd = { title: d.title, url: location.href };
      if (navigator.share) { navigator.share(dd).catch(function () {}); return; }
      var deixe = function (t) { minima.textContent = t; setTimeout(function () { minima.textContent = ""; }, 3000); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { deixe(T.copied); }, function () { deixe(location.href); });
      else deixe(location.href);
    });
  });
})();
