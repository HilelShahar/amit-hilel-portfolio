/* Portfolio upgrade interactions: annotation component, artifact filters, workflow tabs, lightbox. */
(function () {
  "use strict";
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Lightbox (zoom / full screen) */
  var lb = document.createElement("div");
  lb.className = "pf-lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Full size image");
  lb.innerHTML = '<button type="button" aria-label="Close">×</button><img alt="" />';
  var lastFocus = null;
  function openLb(img) {
    lastFocus = document.activeElement;
    lb.querySelector("img").src = img.currentSrc || img.src;
    lb.querySelector("img").alt = img.alt;
    lb.classList.add("open");
    lb.querySelector("button").focus();
  }
  function closeLb() { lb.classList.remove("open"); if (lastFocus) lastFocus.focus(); }
  document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(lb); });
  lb.addEventListener("click", closeLb);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) closeLb(); });

  function init() {
    all(".pf-zoom").forEach(function (img) { img.addEventListener("click", function () { openLb(img); }); });
    all("[data-zoom]").forEach(function (b) {
      b.addEventListener("click", function () { var img = b.parentNode.querySelector("img"); if (img) openLb(img); });
    });

    /* Annotation component: numbered hotspots linked to their explanations */
    all(".anno").forEach(function (anno) {
      var dots = all(".anno-dot", anno), items = all(".anno-list li", anno);
      function pick(i, scroll) {
        dots.forEach(function (d) { d.classList.toggle("on", d.getAttribute("data-i") === i); });
        items.forEach(function (li) {
          var on = li.getAttribute("data-i") === i;
          li.classList.toggle("on", on);
          if (on && scroll && window.matchMedia("(max-width:860px)").matches) li.scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
      }
      dots.forEach(function (d) {
        d.addEventListener("click", function (e) { e.stopPropagation(); pick(d.getAttribute("data-i"), true); });
        d.addEventListener("mouseenter", function () { pick(d.getAttribute("data-i"), false); });
        d.addEventListener("focus", function () { pick(d.getAttribute("data-i"), false); });
      });
      items.forEach(function (li) {
        li.tabIndex = 0;
        li.addEventListener("click", function () { pick(li.getAttribute("data-i"), false); });
        li.addEventListener("mouseenter", function () { pick(li.getAttribute("data-i"), false); });
        li.addEventListener("focus", function () { pick(li.getAttribute("data-i"), false); });
      });
    });

    /* Workflow tabs */
    all("[data-flow]").forEach(function (flow) {
      var steps = all(".flow-step", flow), panes = all(".flow-pane", flow);
      function go(i) {
        steps.forEach(function (s, n) { s.classList.toggle("on", n === i); s.setAttribute("aria-selected", n === i ? "true" : "false"); s.tabIndex = n === i ? 0 : -1; });
        panes.forEach(function (p, n) { p.classList.toggle("on", n === i); });
      }
      steps.forEach(function (s, n) {
        s.addEventListener("click", function () { go(n); });
        s.addEventListener("keydown", function (e) {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            var t = (n + (e.key === "ArrowRight" ? 1 : steps.length - 1)) % steps.length;
            go(t); steps[t].focus(); e.preventDefault();
          }
        });
      });
      go(0);
    });

    /* Artifact gallery filters */
    all("[data-filters]").forEach(function (bar) {
      var chips = all(".chip", bar), cards = all(".art-grid .art-card"), empty = document.querySelector(".art-empty");
      chips.forEach(function (c) {
        c.addEventListener("click", function () {
          var f = c.getAttribute("data-filter"), shown = 0;
          chips.forEach(function (x) { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
          cards.forEach(function (card) {
            var ok = f === "all" || card.getAttribute("data-type") === f;
            card.hidden = !ok; if (ok) { shown++; card.classList.add("in"); }
          });
          if (empty) empty.hidden = shown > 0;
        });
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
