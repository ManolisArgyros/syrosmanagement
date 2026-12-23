// Κολάζ ακινήτων (μεγάλη προβολή με βελάκια, πληκτρολόγιο και σύρσιμο), φίλτρο ομάδων και βήματα «αλλαγή επισκεπτών».
// Χωρίς JavaScript: το κολάζ είναι πλέγμα φωτογραφιών, όλες οι ομάδες και όλα τα βήματα φαίνονται.
"use strict";
(function () {
  var d = document, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Μεγάλη προβολή ----------
  var dlg = d.querySelector("[data-provoli]"), fotos = [].slice.call(d.querySelectorAll(".kolaz-foto"));
  if (dlg && fotos.length && typeof dlg.showModal === "function") {
    var im = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), cur = 0, piso = null;
    var deixe = function (n) {
      cur = (n + fotos.length) % fotos.length;
      var src = fotos[cur].querySelector("img");
      im.src = src.getAttribute("data-megali"); im.alt = src.alt;
      cap.textContent = src.alt + " · " + (cur + 1) + " / " + fotos.length;
    };
    fotos.forEach(function (b, i) {
      b.addEventListener("click", function () { piso = b; deixe(i); dlg.showModal(); d.body.classList.add("kleidoma"); });
    });
    dlg.addEventListener("close", function () { d.body.classList.remove("kleidoma"); if (piso) piso.focus(); });
    dlg.querySelector("[data-kleisimo]").addEventListener("click", function () { dlg.close(); });
    dlg.querySelectorAll("[data-p]").forEach(function (b) { b.addEventListener("click", function () { deixe(cur + +b.getAttribute("data-p")); }); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); deixe(cur + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); deixe(cur - 1); }
    });
    var x0 = null;
    im.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    im.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) deixe(cur + (dx < 0 ? 1 : -1)); });
  } else {
    // Χωρίς dialog: η φωτογραφία ανοίγει σε νέα σελίδα.
    fotos.forEach(function (b) { b.addEventListener("click", function () { location.href = b.querySelector("img").getAttribute("data-megali"); }); });
  }

  // ---------- Φίλτρο ομάδων ----------
  d.querySelectorAll("[data-omades-filtra]").forEach(function (f) {
    f.hidden = false;
    var btns = [].slice.call(f.querySelectorAll("button")), kartes = [].slice.call(d.querySelectorAll(".omada"));
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.classList.contains("energo") ? "true" : "false");
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-fasi");
        btns.forEach(function (x) { x.classList.toggle("energo", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        kartes.forEach(function (c) { c.classList.toggle("svisti", !!k && c.getAttribute("data-fasi") !== k); });
      });
    });
  });

  // ---------- Βήματα με προηγούμενο / επόμενο / σύρσιμο ----------
  d.querySelectorAll("[data-vimata]").forEach(function (box) {
    var li = [].slice.call(box.querySelectorAll("[data-vima]")), k = box.querySelector(".vimata-koumpia");
    var st = box.querySelector(".v-katastasi"), cur = 0;
    box.classList.add("energo-js"); k.hidden = false;
    var deixe = function (n) {
      cur = Math.max(0, Math.min(li.length - 1, n));
      li.forEach(function (x, i) { x.classList.toggle("energo", i === cur); x.classList.toggle("perase", i < cur); });
      st.textContent = d.documentElement.lang === "en" ? "Step " + (cur + 1) + " of " + li.length : "Βήμα " + (cur + 1) + " από " + li.length;
      k.querySelector('[data-v="-1"]').disabled = cur === 0;
      k.querySelector('[data-v="1"]').disabled = cur === li.length - 1;
    };
    k.querySelectorAll("[data-v]").forEach(function (b) { b.addEventListener("click", function () { deixe(cur + +b.getAttribute("data-v")); }); });
    li.forEach(function (x, i) { x.addEventListener("click", function () { deixe(i); }); });
    var x0 = null;
    box.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    box.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) deixe(cur + (dx < 0 ? 1 : -1)); });
    deixe(0);
    if (!reduce && "IntersectionObserver" in window) {
      // Μια φορά, όταν φανεί: τα βήματα προχωρούν μόνα τους μέχρι να τα αγγίξει ο επισκέπτης.
      var t = null, stop = function () { clearInterval(t); };
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting) { o.disconnect(); t = setInterval(function () { if (cur >= li.length - 1) return stop(); deixe(cur + 1); }, 2600); }
      }, { threshold: .5 }).observe(box);
      box.addEventListener("pointerdown", stop); k.addEventListener("click", stop); box.addEventListener("focusin", stop);
    }
  });
})();
