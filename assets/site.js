(function () {
  "use strict";

  /* ---------- Nav: solid after the hero, mark current section ---------- */
  var nav = document.querySelector(".nav");
  var hero = document.querySelector(".hero");
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll("ul a"));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });

  function updateNav() {
    nav.classList.toggle("is-solid", hero.getBoundingClientRect().bottom <= nav.offsetHeight);
    var current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = i;
    });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-current", i === current); });
  }

  /* ---------- Experience tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    updateTimelines();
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

  /* ---------- Timeline: highlight the entry you're reading ---------- */
  var timelines = Array.prototype.slice.call(document.querySelectorAll(".timeline"));
  var hovered = null;

  timelines.forEach(function (tl) {
    var fill = document.createElement("span");
    fill.className = "tl-fill";
    fill.setAttribute("aria-hidden", "true");
    tl.prepend(fill);
    tl.querySelectorAll(".tl-item").forEach(function (item) {
      item.addEventListener("mouseenter", function () { hovered = item; updateTimelines(); });
      item.addEventListener("mouseleave", function () { hovered = null; updateTimelines(); });
    });
  });

  function updateTimelines() {
    var line = window.innerHeight * 0.45;
    timelines.forEach(function (tl) {
      if (tl.offsetParent === null) return; // hidden tab
      var items = Array.prototype.slice.call(tl.querySelectorAll(".tl-item"));
      var active = -1;
      if (hovered && items.indexOf(hovered) !== -1) {
        active = items.indexOf(hovered);
      } else {
        items.forEach(function (it, i) { if (it.getBoundingClientRect().top <= line) active = i; });
        var r = tl.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) active = -1;
      }
      items.forEach(function (it, i) {
        it.classList.toggle("is-active", i === active);
        it.classList.toggle("is-past", active !== -1 && i < active);
      });
      tl.classList.toggle("has-active", active !== -1);
      var fill = tl.querySelector(".tl-fill");
      fill.style.height = active === -1 ? "0px" : (items[active].offsetTop + 10) + "px";
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateNav(); updateTimelines(); ticking = false; });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateNav();
  updateTimelines();
})();
