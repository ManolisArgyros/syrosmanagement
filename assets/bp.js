// Σελίδα business plan (el/en): το ίδιο που έκανε το inline script του live site, σε αρχείο για το CSP.
// ?misthosi / ?lease: προεπιλέγει τη μίσθωση και κρατά την επιλογή στο κουμπί άλλης γλώσσας.
// Έλεγχος ονόματος και τηλεφώνου πριν από την αποστολή. Η φόρμα στέλνεται κανονικά στο Web3Forms (redirect στη σελίδα ευχαριστίας).
"use strict";
(function () {
  var d = document, en = d.documentElement.lang === "en";
  var mis = en ? /lease/.test(location.search) : /misthosi/.test(location.search);
  if (mis) {
    var r = d.querySelector('input[value="Μίσθωση στην εταιρεία"]') || d.querySelector('input[value="Lease to Syros Management"]');
    if (r) r.checked = true;
    var g = d.querySelector(".glossa");
    if (g) g.href = en ? "/business-plan/?misthosi#forma" : "/en/business-plan/?lease#form";
  }
  var f = d.querySelector("form.f");
  if (!f) return;
  f.addEventListener("submit", function (e) {
    var n = (f.elements.name.value || "").trim(), p = (f.elements.phone.value || "").replace(/\D/g, "");
    if (!n || p.length < 10) {
      e.preventDefault();
      f.querySelector(".err").classList.add("on");
      (n ? f.elements.phone : f.elements.name).focus();
    } else {
      f.querySelector("button[type=submit]").textContent = en ? "Sending…" : "Αποστολή…";
    }
  });
})();
