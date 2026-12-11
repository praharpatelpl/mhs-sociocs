/* Midsouth Hotel Supply - Sociocs helpers v1
   Read-only: only adds labels to what is already on screen.
   No network calls, no keys, never sends or edits a message.
   Remove the URL in Sociocs settings to undo. */
(function () {
  "use strict";
  var FLAGS = [
    { re: /\b(invoice|statement|balance|payment|paid|pay)\b/i, label: "Billing", bg: "#fff7ec", fg: "#a63f0c" },
    { re: /\b(damaged|broken|missing|wrong|short|defect\w*|leak\w*)\b/i, label: "Problem", bg: "#fdecea", fg: "#b3261e" },
    { re: /\b(late|where is|tracking|delivery|deliver\w*|shipment)\b/i, label: "Delivery", bg: "#eaf2fd", fg: "#1a56a6" },
    { re: /\b(cancel\w*|refund|return)\b/i, label: "Cancel/Return", bg: "#fdecea", fg: "#b3261e" },
    { re: /\b(quote|price|pricing|order|need|reorder)\b/i, label: "Sales", bg: "#eaf7ee", fg: "#1b6b35" }
  ];
  var OPTOUT = /^\s*(stop|stopall|unsubscribe|cancel|end|quit|opt\s*out)\s*[.!]*\s*$/i;

  function me() {
    var n = document.querySelector(".navbar .dropdown-toggle .pr-1");
    return n ? n.textContent.trim() : "";
  }

  function chip(text, bg, fg) {
    var s = document.createElement("span");
    s.className = "mhs-chip";
    s.textContent = text;
    s.style.cssText = "display:inline-block;margin-left:8px;padding:1px 9px;border-radius:980px;font-size:11px;font-weight:700;background:" + bg + ";color:" + fg + ";vertical-align:middle;";
    return s;
  }

  function scan() {
    var rows = document.querySelectorAll(".s-lg-list .list-group-item");
    var user = me();
    var optedOut = false;
    rows.forEach(function (row) {
      var textEl = row.querySelector(".media-item-md");
      var head = row.querySelector(".media-body > div");
      if (!textEl || !head) return;
      var text = textEl.textContent || "";
      var fromTeam = user && head.textContent.indexOf(user) === 0;
      if (fromTeam) return;                       /* only label what customers wrote */
      if (OPTOUT.test(text)) optedOut = true;
      if (row.getAttribute("data-mhs") === text) return;
      row.setAttribute("data-mhs", text);
      head.querySelectorAll(".mhs-chip").forEach(function (c) { c.remove(); });
      FLAGS.forEach(function (f) { if (f.re.test(text)) head.appendChild(chip(f.label, f.bg, f.fg)); });
    });
    banner(optedOut);
  }

  function banner(show) {
    var id = "mhs-optout";
    var el = document.getElementById(id);
    if (!show) { if (el) el.remove(); return; }
    if (el) return;
    var list = document.querySelector(".s-lg-list");
    if (!list || !list.parentElement) return;
    el = document.createElement("div");
    el.id = id;
    el.textContent = "Customer opted out (STOP). Do not text this number again.";
    el.style.cssText = "background:#fdecea;color:#b3261e;font-weight:700;padding:8px 14px;border-radius:8px;margin:6px 12px;font-size:13px;";
    list.parentElement.insertBefore(el, list);
  }

  var t;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 200); })
    .observe(document.body, { childList: true, subtree: true });
  scan();
})();
