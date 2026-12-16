// Διαδραστικά εργαλεία των άρθρων (tools/ergaleia.py): φόρος ενοικίων, τέλος ανθεκτικότητας, ημερολόγιο Σύρου,
// λίστα ν. 5170/2025, κουίζ «διαχείριση ή μίσθωση». Όλα στη συσκευή του επισκέπτη: τίποτα δεν αποθηκεύεται ή στέλνεται.
"use strict";
(function () {
  var d = document;
  var eu = function (x) { return "€" + Math.round(x).toLocaleString("el-GR"); };
  var gemise = function (i) { i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min) * 100) + "%"); };

  // ---------- Φόρος ενοικίων 2026 ----------
  d.querySelectorAll('[data-erg="foros"]').forEach(function (b) {
    var i = b.querySelector("input"), K = [[12000, .15], [24000, .25], [35000, .35], [Infinity, .45]];
    var f = function () {
      var v = +i.value, foros = 0, kato = 0;
      for (var n = 0; n < K.length; n++) { var pano = Math.min(v, K[n][0]); if (pano > kato) foros += (pano - kato) * K[n][1]; if (v <= K[n][0]) break; kato = K[n][0]; }
      gemise(i);
      b.querySelector("#f-eis-o").textContent = eu(v);
      b.querySelector("#f-foros").textContent = eu(foros);
      b.querySelector("#f-mesos").textContent = (v ? foros / v * 100 : 0).toFixed(1).replace(".", ",") + "%";
      b.querySelector("#f-meni").textContent = eu(v - foros);
    };
    i.addEventListener("input", f); f();
  });

  // ---------- Τέλος ανθεκτικότητας ----------
  d.querySelectorAll('[data-erg="telos"]').forEach(function (b) {
    var T = { mikro: [8, 2], megalo: [15, 4] }, kal = b.querySelector("#t-kal"), xeim = b.querySelector("#t-xeim");
    var f = function () {
      var e = b.querySelector('input[name="t-eidos"]:checked').value;
      gemise(kal); gemise(xeim);
      b.querySelector("#t-kal-o").textContent = kal.value; b.querySelector("#t-xeim-o").textContent = xeim.value;
      b.querySelector("#t-synolo").textContent = eu(kal.value * T[e][0] + xeim.value * T[e][1]);
    };
    b.addEventListener("input", f); b.addEventListener("change", f); f();
  });

  // ---------- Ημερολόγιο: καρτέλες μηνών (βελάκια, Home/End, σύρσιμο) ----------
  d.querySelectorAll('[data-erg="imerologio"]').forEach(function (b) {
    b.classList.add("energo-js");
    var tabs = [].slice.call(b.querySelectorAll('[role="tab"]')), panels = [].slice.call(b.querySelectorAll('[role="tabpanel"]'));
    var deixe = function (n, estiasi) {
      n = (n + tabs.length) % tabs.length;
      tabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === n ? "true" : "false"); t.tabIndex = i === n ? 0 : -1; });
      panels.forEach(function (p, i) { p.hidden = i !== n; });
      if (estiasi) tabs[n].focus();
      tabs[n].scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    var trexon = function () { return tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; }); };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { deixe(i); });
      t.addEventListener("keydown", function (e) {
        var m = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (m) { e.preventDefault(); deixe(i + m, true); }
        if (e.key === "Home") { e.preventDefault(); deixe(0, true); }
        if (e.key === "End") { e.preventDefault(); deixe(tabs.length - 1, true); }
      });
    });
    var x0 = null, pl = b.querySelector(".mines-panels");
    pl.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    pl.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) deixe(trexon() + (dx < 0 ? 1 : -1)); });
    deixe(trexon());
  });

  // ---------- Λίστα ετοιμότητας ν. 5170/2025 ----------
  d.querySelectorAll('[data-erg="elegxos"]').forEach(function (b) {
    var boxes = [].slice.call(b.querySelectorAll('input[type="checkbox"]')), bar = b.querySelector(".erg-proodos i"), out = b.querySelector("#e-apot");
    var f = function () {
      var n = boxes.filter(function (x) { return x.checked; }).length, ola = boxes.length;
      bar.style.width = (n / ola * 100) + "%";
      if (!n) { out.textContent = "Τσεκάρετε ό,τι ήδη έχει το σπίτι σας."; return; }
      if (n === ola) { out.textContent = "Έχετε και τα " + ola + ". Το σπίτι σας είναι έτοιμο για τον έλεγχο."; return; }
      var leipoun = boxes.filter(function (x) { return !x.checked; }).map(function (x) { return x.parentNode.textContent.trim(); });
      out.textContent = "Έχετε " + n + " από τα " + ola + ". Λείπουν: " + leipoun.join(" · ") + ".";
    };
    b.addEventListener("change", f);
  });

  // ---------- Φίλτρο θεμάτων στη λίστα του blog ----------
  d.querySelectorAll("[data-filtra]").forEach(function (f) {
    f.hidden = false;
    var btns = [].slice.call(f.querySelectorAll("button")), items = [].slice.call(d.querySelectorAll(".blog-lista li[data-kat]"));
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.classList.contains("energo") ? "true" : "false");
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-kat");
        btns.forEach(function (x) { x.classList.toggle("energo", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        items.forEach(function (li) { li.hidden = !!k && li.getAttribute("data-kat") !== k; });
      });
    });
  });

  // ---------- Κουίζ: διαχείριση ή μίσθωση ----------
  d.querySelectorAll('[data-erg="kouiz"]').forEach(function (b) {
    var out = b.querySelector("#k-apot"), link = b.querySelector("#k-link"), n = b.querySelectorAll("fieldset").length;
    b.addEventListener("change", function () {
      var ap = [].slice.call(b.querySelectorAll("input:checked")).map(function (x) { return x.value; });
      if (ap.length < n) { out.textContent = "Απαντήσατε σε " + ap.length + " από τις " + n + " ερωτήσεις."; return; }
      var m = ap.filter(function (v) { return v === "m"; }).length;
      if (m >= 3) { out.textContent = "Σας ταιριάζει η πλήρης διαχείριση: μεγαλύτερα έσοδα, το σπίτι στη διάθεσή σας, εμείς κάνουμε όλη τη δουλειά."; link.href = link.href.split("?")[0].split("#")[0] + "#forma"; link.textContent = "Δωρεάν business plan διαχείρισης"; }
      else if (m <= 1) { out.textContent = "Σας ταιριάζει η μίσθωση στην εταιρεία: σταθερό ενοίκιο κάθε μήνα, χωρίς ρίσκο πληρότητας."; link.href = link.href.split("?")[0].split("#")[0] + "?misthosi#forma"; link.textContent = "Μάθετε πόσο ενοίκιο σας δίνουμε"; }
      else { out.textContent = "Σας ταιριάζουν και οι δύο τρόποι. Το business plan τους συγκρίνει με νούμερα για το δικό σας σπίτι."; link.href = link.href.split("?")[0].split("#")[0] + "#forma"; link.textContent = "Δωρεάν business plan με τη σύγκριση"; }
    });
  });
})();
