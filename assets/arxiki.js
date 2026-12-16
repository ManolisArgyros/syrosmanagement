// Αρχική: πολυβηματική φόρμα, καρφωμένη ενότητα «Πώς ξεκινάμε», οριζόντια κύλιση ακινήτων, υπολογιστής εσόδων.
// Χωρίς JavaScript: οι «πόρτες» είναι σύνδεσμοι στη φόρμα της σελίδας business plan, τα βήματα και οι κάρτες φαίνονται όλα,
// ο υπολογιστής δείχνει το αρχικό παράδειγμα με τα νούμερά του.
"use strict";
(function () {
  var d = document, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Υπολογιστής εσόδων: μόνο με τα νούμερα του επισκέπτη ----------
  var yp = d.querySelector("[data-ypologistis]");
  if (yp) {
    var en = d.documentElement.lang === "en";
    var eu = function (x) { return "€" + Math.round(x).toLocaleString(en ? "en-GB" : "el-GR"); };
    var inp = { timi: d.getElementById("y-timi"), vradia: d.getElementById("y-vradia"), exoda: d.getElementById("y-exoda") };
    var ypologise = function () {
      Object.keys(inp).forEach(function (k) {
        var i = inp[k], p = (i.value - i.min) / (i.max - i.min) * 100;
        i.style.setProperty("--p", p + "%");
        d.getElementById("y-" + k + "-o").textContent = (i.getAttribute("data-pro") ? "€" : "") + Number(i.value).toLocaleString(en ? "en-GB" : "el-GR");
      });
      var mikta = inp.timi.value * inp.vradia.value, exoda = inp.exoda.value * 12;
      d.getElementById("y-mikta").textContent = eu(mikta);
      d.getElementById("y-kathara").textContent = eu(mikta - exoda);
    };
    Object.keys(inp).forEach(function (k) { inp[k].addEventListener("input", ypologise); });
    ypologise();
  }

  // ---------- Πώς ξεκινάμε: το κινητό μένει καρφωμένο και αλλάζει οθόνη με κάθε βήμα ----------
  var kf = d.querySelector("[data-karfoma]");
  if (kf && "IntersectionObserver" in window && matchMedia("(min-width: 901px)").matches) {
    kf.classList.add("kylisi");
    var vimata = [].slice.call(kf.querySelectorAll("[data-vima]")), othones = [].slice.call(kf.querySelectorAll("[data-othoni]"));
    var kin = kf.querySelector(".kinito");
    var deixe = function (n) {
      vimata.forEach(function (v, i) { v.classList.toggle("energo", i === n); });
      othones.forEach(function (o, i) { o.classList.toggle("energo", i === n); });
      kin.className = "kinito othoni-" + n;
    };
    deixe(0);
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) deixe(+e.target.getAttribute("data-vima")); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    vimata.forEach(function (v) { obs.observe(v); v.addEventListener("pointerenter", function () { deixe(+v.getAttribute("data-vima")); }); });
  }

  // ---------- Οριζόντια κύλιση ακινήτων: κουμπιά, πληκτρολόγιο, σύρσιμο (εγγενές) ----------
  var kyl = d.querySelector("[data-kyliomena]"), kk = d.querySelector("[data-kylisi-koumpia]");
  if (kyl && kk) {
    var piso = kk.querySelector('[data-pros="-1"]'), mpros = kk.querySelector('[data-pros="1"]');
    var enimerose = function () {
      piso.disabled = kyl.scrollLeft < 8;
      mpros.disabled = kyl.scrollLeft + kyl.clientWidth > kyl.scrollWidth - 8;
      kk.hidden = kyl.scrollWidth <= kyl.clientWidth + 8;
    };
    kk.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        var karta = kyl.querySelector(".akinito");
        kyl.scrollBy({ left: +b.getAttribute("data-pros") * (karta ? karta.offsetWidth + 16 : 300), behavior: reduce ? "auto" : "smooth" });
      });
    });
    kyl.addEventListener("scroll", function () { requestAnimationFrame(enimerose); }, { passive: true });
    addEventListener("resize", enimerose);
    enimerose();
  }

  // ---------- Πολυβηματική φόρμα (Web3Forms), όπως στο live site, χωρίς inline script ----------
  var dl = d.getElementById("sheet"), f = d.getElementById("lead");
  if (!dl || !f || typeof dl.showModal !== "function") return;
  var K = JSON.parse(dl.getAttribute("data-kcfg")), body = d.body;
  var steps = [].slice.call(f.querySelectorAll(".st")), cur = 0, path = "";
  var bar = dl.querySelector(".prog .tr i"), lab = dl.querySelector(".prog > span"), chip = d.getElementById("chip");
  function setPath(p) {
    path = p; f.setAttribute("data-p", p); dl.setAttribute("data-p", p); f.elements.path.value = K.paths[p];
    chip.querySelector("b").textContent = K.paths[p]; chip.classList.add("on");
    f.querySelectorAll(".mo input").forEach(function (i) { i.disabled = p !== "m"; });
    f.querySelectorAll(".lo input").forEach(function (i) { i.disabled = p !== "l"; });
    d.getElementById("em").required = p === "m";
  }
  function show(n, dir) {
    var prev = cur; cur = n;
    steps.forEach(function (s, i) { s.classList.remove("rev"); s.classList.toggle("on", i === n); if (i === n && (dir < 0 || n < prev)) s.classList.add("rev"); });
    bar.style.width = ((n + 1) / 4 * 100) + "%";
    lab.textContent = K.step + " " + (n + 1) + " " + K.of + " 4";
    var h = steps[n].querySelector("legend,.q");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    dl.querySelector(".sbody").scrollTop = 0;
  }
  function open(p) {
    f.hidden = false; d.getElementById("done").classList.remove("on"); dl.querySelector(".prog").hidden = false;
    if (p) { setPath(p); show(cur > 0 ? cur : 1); } else { show(path ? Math.max(cur, 1) : 0); }
    if (!dl.open) { dl.showModal(); body.classList.add("kleidoma"); }
  }
  function close() {
    if (!dl.open) return;
    dl.classList.add("kleinei");
    setTimeout(function () { dl.classList.remove("kleinei"); dl.close(); body.classList.remove("kleidoma"); }, reduce ? 0 : 200);
  }
  d.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      var p = b.getAttribute("data-open");
      if (p && p !== path && cur > 1) cur = 1;
      open(p);
    });
  });
  dl.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
  dl.addEventListener("click", function (e) { if (e.target === dl) close(); });
  d.getElementById("x").addEventListener("click", close);
  chip.querySelector("button").addEventListener("click", function () { show(0, -1); });
  var ptr = false;
  f.addEventListener("pointerdown", function (e) { ptr = !!e.target.closest(".opt"); });
  function val(n) { var x = f.querySelector('input[name="' + n + '"]:checked:not(:disabled)'); return x ? x.value : ""; }
  f.addEventListener("change", function (e) {
    var n = e.target.name; if (!ptr) return; ptr = false;
    if (n === "property") setTimeout(function () { show(2); }, 240);
    if ((n === "area" || n === "bedrooms" || n === "status") && val("area") && val("bedrooms") && val("status")) setTimeout(function () { show(3); }, 240);
  });
  f.querySelectorAll(".nx").forEach(function (b) {
    b.addEventListener("click", function () {
      var need = cur === 1 ? ["property"] : ["area", "bedrooms", "status"];
      for (var i = 0; i < need.length; i++) {
        if (!val(need[i])) {
          var x = f.querySelector('input[name="' + need[i] + '"]:not(:disabled)'); x.focus();
          if (!reduce && x.closest(".opt").parentNode.animate) x.closest(".opt").parentNode.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 260 });
          return;
        }
      }
      show(cur + 1);
    });
  });
  f.querySelectorAll(".back").forEach(function (b) { b.addEventListener("click", function () { show(Math.max(cur - 1, 0), -1); }); });
  var nm = d.getElementById("nm"), ph = d.getElementById("ph"), em = d.getElementById("em");
  function err(i, m) { d.getElementById(i.id + "-e").textContent = m || ""; i.setAttribute("aria-invalid", m ? "true" : "false"); }
  function chk(i, quiet) {
    var v = i.value.trim(), m = "";
    if (i === nm && !v) m = K.en;
    if (i === ph && v.replace(/\D/g, "").length < 10) m = K.ep;
    if (i === em && (i.required || v) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = K.ee;
    if (!quiet) err(i, m);
    return !m;
  }
  [nm, ph, em].forEach(function (i) {
    i.addEventListener("blur", function () { if (i.value) chk(i); });
    i.addEventListener("input", function () { if (i.getAttribute("aria-invalid") === "true") chk(i); });
  });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = [nm, ph, em].filter(function (i) { return !chk(i); });
    if (bad.length) { bad[0].focus(); return; }
    var b = f.querySelector('button[type="submit"]'), t = b.innerHTML;
    b.disabled = true; b.innerHTML = '<span class="spin" aria-hidden="true"></span>' + K.sending;
    function ok() {
      var ct = d.getElementById("ct"), w = ct.selectedIndex < 1 ? K.any : K.tpl.replace("{a}", ct.value.split(" – ")[0]).replace("{b}", ct.value.split(" – ")[1]);
      var o = K.ok[path], box = d.getElementById("done"), nmv = nm.value.trim().split(" ")[0];
      box.querySelector("h2").textContent = o[0].replace("{name}", nmv);
      box.querySelector("p").textContent = o[1].replace("{when}", w);
      f.hidden = true; dl.querySelector(".prog").hidden = true; chip.classList.remove("on"); box.classList.add("on");
      box.querySelector("h2").setAttribute("tabindex", "-1"); box.querySelector("h2").focus();
      b.disabled = false; b.innerHTML = t;
    }
    function no() { b.disabled = false; b.innerHTML = t; d.getElementById("send-e").textContent = K.es; }
    if (window.KPREVIEW || /(^|\.)onrender\.com$|^localhost$|^127\./.test(location.hostname) || location.protocol === "file:") { setTimeout(ok, 700); return; }
    fetch(f.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(f) })
      .then(function (r) { return r.json().then(function (j) { return r.ok && j.success; }, function () { return false; }); })
      .then(function (s) { s ? ok() : no(); }).catch(no);
  });
  d.getElementById("okb").addEventListener("click", close);
})();
