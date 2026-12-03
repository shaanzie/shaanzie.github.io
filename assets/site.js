// Experience tabs and timeline highlight.
(function () {
  var tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  var timelines = Array.from(document.querySelectorAll(".timeline"));
  var hovered = null;

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    update();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var next = tabs[(i + d + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  // Highlight the entry being read (or hovered), filling the line down to it.
  timelines.forEach(function (tl) {
    var fill = document.createElement("span");
    fill.className = "tl-fill";
    tl.prepend(fill);
    tl.querySelectorAll(":scope > li").forEach(function (item) {
      item.addEventListener("mouseenter", function () { hovered = item; update(); });
      item.addEventListener("mouseleave", function () { hovered = null; update(); });
    });
  });

  function update() {
    timelines.forEach(function (tl) {
      if (tl.offsetParent === null) return;
      var items = Array.from(tl.querySelectorAll(":scope > li"));
      var active = items.indexOf(hovered);
      if (active === -1) {
        items.forEach(function (it, i) {
          if (it.getBoundingClientRect().top <= window.innerHeight * 0.5) active = i;
        });
      }
      items.forEach(function (it, i) {
        it.classList.toggle("is-active", i === active);
        it.classList.toggle("is-past", i < active);
      });
      tl.querySelector(".tl-fill").style.height = active === -1 ? "0" : items[active].offsetTop + 6 + "px";
    });
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
