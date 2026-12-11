/* Midsouth Hotel Supply - Sociocs helpers v2
   No network calls, no keys, never sends or edits a message by itself.
   v1 (everyone): topic chips + STOP banner.
   v2 (PILOT users only): quick-reply buttons, waiting-age colours, Alt+N next waiting.
   To roll out to everyone, set PILOT = null. Remove the URL in Sociocs settings to undo. */
(function () {
  "use strict";
  var FLAGS = [
    { re: /\b(invoice|statement|balance|payment|paid|pay)\b/i, label: "Billing", bg: "#fff7ec", fg: "#a63f0c" },
    { re: /\b(damaged|broken|missing|wrong|short|defect\w*|leak\w*)\b/i, label: "Problem", bg: "#fdecea", fg: "#b3261e" },
    { re: /\b(late|where is|tracking|delivery|deliver\w*|shipment)\b/i, label: "Delivery", bg: "#eaf2fd", fg: "#1a56a6" },
    { re: /\b(cancel\w*|refund|return)\b/i, label: "Cancel/Return", bg: "#fdecea", fg: "#b3261e" },
    { re: /\b(quote|price|pricing|order|need|reorder)\b/i, label: "Sales", bg: "#eaf7ee", fg: "#1b6b35" }
  ];
  var PILOT = ["Prahar Patel"];
  var QUICK = [
    ["Order confirmed", "Thanks! Your order is confirmed. We'll email over your sales order shortly."],
    ["Quote coming", "Thanks for the inquiry! We'll send over a quote shortly."],
    ["Billing Center", "You can view and pay your invoices anytime in your Billing Center: https://books.midsouthhotelsupply.com/portal/midsouthhotelsupply/index"],
    ["Truck in area", "Our truck will be in your area soon. Need to stock up on supplies? Send us your order and we'll deliver it. Ask about our monthly deals!"],
    ["Thanks / no problem", "No problem at all! Thanks for letting us know. Please let us know if anything comes up."],
    ["Damaged item", "So sorry about that! Please send us a photo and your invoice number and we'll make it right."]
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

  function pilot() { return !PILOT || PILOT.indexOf(me()) !== -1; }

  /* ---- v2-1: quick-reply buttons (only fill the box; person still presses send) ---- */
  function setText(ta, text) {
    var cur = ta.value || "";
    var m = cur.match(/\n- [^\n]+$/);
    var sig = m ? m[0] : "";
    var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, text + sig);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.focus();
    ta.setSelectionRange(text.length, text.length);
  }
  function quickBar() {
    var ta = document.querySelector("textarea.s-textarea");
    var box = document.querySelector(".reply_box");
    var old = document.getElementById("mhs-quick");
    if (!ta || !box) { if (old) old.remove(); return; }
    if (old) return;
    var bar = document.createElement("div");
    bar.id = "mhs-quick";
    bar.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;padding:0 0 8px 0;";
    QUICK.forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = q[0];
      b.style.cssText = "border:1px solid #e3e3e8;background:#fff;color:#1d1d1f;border-radius:980px;padding:3px 12px;font-size:12px;font-weight:600;cursor:pointer;";
      b.onmouseenter = function () { b.style.borderColor = "#f29428"; b.style.background = "#fff7ec"; };
      b.onmouseleave = function () { b.style.borderColor = "#e3e3e8"; b.style.background = "#fff"; };
      b.onclick = function (e) { e.preventDefault(); var t2 = document.querySelector("textarea.s-textarea"); if (t2) setText(t2, q[1]); };
      bar.appendChild(b);
    });
    box.insertBefore(bar, box.firstChild);
  }

  /* ---- v2-3: colour waiting conversations by how long they have waited ---- */
  function ageHours(txt) {
    txt = (txt || "").toLowerCase();
    var n = parseInt(txt, 10);
    if (/^(a|an) /.test(txt)) n = 1;
    if (isNaN(n)) return null;
    if (/minute|second|now/.test(txt)) return 0;
    if (/hour/.test(txt)) return n;
    if (/day/.test(txt)) return n * 24;
    if (/week|month|year/.test(txt)) return n * 168;
    return null;
  }
  function ageRows() {
    document.querySelectorAll(".s-list-group-item.watching-class").forEach(function (r) {
      var ts = r.querySelector(".timestamp");
      var h = ts ? ageHours(ts.textContent) : null;
      var lvl = h === null ? "" : h >= 24 ? "red" : h >= 2 ? "amber" : "";
      if (r.getAttribute("data-mhs-age") !== lvl) {
        r.setAttribute("data-mhs-age", lvl);
        var st = r.style;
        ["border-left-color", "background-color", "border-left-width"].forEach(function (k) { st.removeProperty(k); });
        if (lvl === "red") { st.setProperty("border-left-color", "#b3261e", "important"); st.setProperty("background-color", "#f9d4d0", "important"); st.setProperty("border-left-width", "4px", "important"); }
        else if (lvl === "amber") { st.setProperty("border-left-color", "#f29428", "important"); st.setProperty("border-left-width", "4px", "important"); }
      }
    });
  }

  /* ---- v2-8: Alt+N jumps to the next waiting conversation ---- */
  document.addEventListener("keydown", function (e) {
    if (!(e.altKey && e.code === "KeyN") || !pilot()) return;
    var rows = Array.prototype.slice.call(document.querySelectorAll(".s-list-group-item"));
    var cur = rows.findIndex(function (r) { return /\b(active|selected)\b/.test(r.className); });
    for (var i = 1; i <= rows.length; i++) {
      var r = rows[(cur + i + rows.length) % rows.length];
      if (r && r.classList.contains("watching-class")) { r.click(); e.preventDefault(); return; }
    }
  });

  function pilotScan() { if (!pilot()) return; try { quickBar(); ageRows(); } catch (err) { /* never break the page */ } }

  var t;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { scan(); pilotScan(); }, 200); })
    .observe(document.body, { childList: true, subtree: true });
  scan();
  pilotScan();
})();
