/* ============ UI interactions ============ */
(function () {
  "use strict";
  var root    = document.documentElement;
  var main    = document.getElementById("main");
  var split   = document.getElementById("split");
  var splitDiv = document.getElementById("splitDivider");
  var editorView = document.getElementById("editorView");
  var settingsView = document.getElementById("settingsView");
  var settingsNavButton = document.getElementById("settingsNavButton");
  var backToEditorButton = document.getElementById("backToEditorButton");

  function load(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      console.warn("[Alfa-Code] Could not save preference:", key, e);
      return false;
    }
  }

  function loadNumber(key, fallback, min, max) {
    var raw;
    try {
      raw = localStorage.getItem(key);
    } catch (e) {
      return fallback;
    }
    if (raw === null) return fallback;

    var value;
    try {
      value = JSON.parse(raw);
    } catch (e) {
      save(key, fallback);
      return fallback;
    }

    if (typeof value !== "number" || !Number.isFinite(value)) {
      save(key, fallback);
      return fallback;
    }

    var normalized = Math.min(max, Math.max(min, value));
    if (normalized !== value) save(key, normalized);
    return normalized;
  }

  function makeResizer(handle, opts) {
    var dragging = false;
    function valueFromEvent(e) {
      if (opts.percentOf) {
        var rect = opts.percentOf.getBoundingClientRect();
        return ((e.clientX - rect.left) / rect.width) * 100;
      }
      return opts.reverse ? (window.innerWidth - e.clientX) : e.clientX;
    }
    handle.addEventListener("pointerdown", function (e) {
      dragging = true;
      handle.classList.add("is-dragging");
      document.body.classList.add("resizing");
      if (handle.setPointerCapture) handle.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    handle.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      opts.set(valueFromEvent(e));
    });
    function stop() {
      if (!dragging) return;
      dragging = false;
      handle.classList.remove("is-dragging");
      document.body.classList.remove("resizing");
      if (opts.onEnd) opts.onEnd();
    }
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
    handle.addEventListener("dblclick", function () {
      opts.set(opts.default);
      if (opts.onEnd) opts.onEnd();
    });
    handle.addEventListener("keydown", function (e) {
      var cur = opts.current();
      var step = opts.step || 16;
      if (e.key === "ArrowLeft")  { opts.set(cur - step); e.preventDefault(); if (opts.onEnd) opts.onEnd(); }
      if (e.key === "ArrowRight") { opts.set(cur + step); e.preventDefault(); if (opts.onEnd) opts.onEnd(); }
      if (e.key === "Home")       { opts.set(opts.min);   e.preventDefault(); if (opts.onEnd) opts.onEnd(); }
      if (e.key === "End")        { opts.set(opts.max);   e.preventDefault(); if (opts.onEnd) opts.onEnd(); }
    });
  }

  var sidebarControllers = {};

  function reconcileSidebarWidths(prioritySide) {
    var left = sidebarControllers.left;
    var right = sidebarControllers.right;
    if (!left || !right) return;

    var leftOpen = left.isOpen();
    var rightOpen = right.isOpen();
    var leftWidth = left.preferredWidth();
    var rightWidth = right.preferredWidth();

    if (window.innerWidth > 768) {
      var budget = window.innerWidth - 200 - 20;
      var leftRail = left.getRail();
      var rightRail = right.getRail();

      if (leftOpen && rightOpen) {
        var leftMin = left.minWidth();
        var rightMin = right.minWidth();
        if (leftWidth + rightWidth > budget) {
          if (prioritySide === "left") {
            leftWidth = Math.max(leftMin, Math.min(leftWidth, budget - rightMin));
            rightWidth = Math.max(rightMin, Math.min(rightWidth, budget - leftWidth));
            if (leftWidth + rightWidth > budget) rightWidth = budget - leftWidth;
          } else if (prioritySide === "right") {
            rightWidth = Math.max(rightMin, Math.min(rightWidth, budget - leftMin));
            leftWidth = Math.max(leftMin, Math.min(leftWidth, budget - rightWidth));
            if (leftWidth + rightWidth > budget) leftWidth = budget - rightWidth;
          } else {
            var extraBudget = Math.max(0, budget - leftMin - rightMin);
            var leftExtra = Math.max(0, leftWidth - leftMin);
            var rightExtra = Math.max(0, rightWidth - rightMin);
            var totalExtra = leftExtra + rightExtra;
            if (totalExtra > 0) {
              leftWidth = Math.round(leftMin + extraBudget * leftExtra / totalExtra);
              rightWidth = budget - leftWidth;
            } else {
              leftWidth = leftMin;
              rightWidth = rightMin;
            }
          }
        }
      } else if (leftOpen) {
        leftWidth = Math.max(left.minWidth(), Math.min(leftWidth, budget - rightRail));
      } else if (rightOpen) {
        rightWidth = Math.max(right.minWidth(), Math.min(rightWidth, budget - leftRail));
      }
    }

    left.applyWidth(leftWidth);
    right.applyWidth(rightWidth);
  }

  function makeSidebar(opts) {
    var sidebar = document.getElementById(opts.sidebarId);
    var toggle  = document.getElementById(opts.toggleId);
    var resizer = document.getElementById(opts.resizerId);
    var side    = opts.side;
    var cssVar  = side === "left" ? "--left-w" : "--right-w";
    var railVar = side === "left" ? "--left-rail" : "--right-rail";
    var MAIN_MIN = 200;
    var DEFAULT = loadNumber(opts.storeKey, opts.defaultW, opts.min, opts.max);
    var current = DEFAULT;
    var preferred = DEFAULT;
    var isOpen  = false;
    var pinned  = false;
    var closeTimer = null;
    var suppressHoverUntil = 0;

    function getRail() {
      return parseInt(getComputedStyle(root).getPropertyValue(railVar), 10) || 56;
    }
    function isMobile() { return window.innerWidth <= 768; }
    function applyWidth(px) {
      var w = Math.round(Math.min(opts.max, Math.max(opts.min, px)));
      current = w;
      root.style.setProperty(cssVar, w + "px");
      resizer.setAttribute("aria-valuenow", w);
      resizer.setAttribute("aria-valuetext", w + " pixels");
    }
    function setWidth(px) {
      var next = Number(px);
      if (!Number.isFinite(next)) next = preferred;
      preferred = Math.round(Math.min(opts.max, Math.max(opts.min, next)));
      if (sidebarControllers.left && sidebarControllers.right) {
        reconcileSidebarWidths(side);
      } else {
        applyWidth(preferred);
      }
    }
    function applyOpen(open) {
      isOpen = open;
      sidebar.classList.toggle("is-open", open);
      main.classList.toggle(side + "-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", (open ? "Collapse " : "Expand ") + side + " menu");
      resizer.classList.toggle("is-active", open);
      if (sidebarControllers.left && sidebarControllers.right) {
        reconcileSidebarWidths(open ? side : (side === "left" ? "right" : "left"));
      }
    }
    function cancelClose() {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    }
    function scheduleClose() {
      cancelClose();
      if (pinned) return;
      closeTimer = setTimeout(function () {
        if (!pinned) applyOpen(false);
        closeTimer = null;
      }, 250);
    }

    toggle.addEventListener("click", function () {
      cancelClose();
      if (pinned) {
        pinned = false;
        applyOpen(false);
        suppressHoverUntil = Date.now() + 500;
      } else {
        pinned = true;
        applyOpen(true);
      }
    });

    sidebar.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      if (isMobile()) return;
      if (Date.now() < suppressHoverUntil) return;
      cancelClose();
      if (!isOpen) applyOpen(true);
    });
    sidebar.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      if (isMobile()) return;
      scheduleClose();
    });
    resizer.addEventListener("pointerenter", cancelClose);
    resizer.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      if (isMobile()) return;
      scheduleClose();
    });

    makeResizer(resizer, {
      set: setWidth,
      current: function () { return current; },
      default: opts.defaultW,
      min: opts.min,
      max: opts.max,
      step: 16,
      reverse: side === "right",
      onEnd: function () { save(opts.storeKey, preferred); }
    });

    setWidth(DEFAULT);
    applyOpen(false);
    resizer.setAttribute("aria-valuemin", opts.min);
    resizer.setAttribute("aria-valuemax", opts.max);

    var controller = {
      open: function () { pinned = true; applyOpen(true); },
      close: function () { pinned = false; applyOpen(false); },
      isOpen: function () { return isOpen; },
      preferredWidth: function () { return preferred; },
      minWidth: function () { return opts.min; },
      getRail: getRail,
      applyWidth: applyWidth
    };
    sidebarControllers[side] = controller;
    reconcileSidebarWidths();
    return controller;
  }

  var leftSidebar = makeSidebar({
    sidebarId: "sidebarLeft",
    toggleId:  "leftToggle",
    resizerId: "leftResizer",
    side:      "left",
    storeKey:  "alfa-code:left-w",
    defaultW:  240,
    min: 200,
    max: 560
  });
  var rightSidebar = makeSidebar({
    sidebarId: "sidebarRight",
    toggleId:  "rightToggle",
    resizerId: "rightResizer",
    side:      "right",
    storeKey:  "alfa-code:right-w",
    defaultW:  240,
    min: 200,
    max: 560
  });

  var SPLIT_MIN = 15, SPLIT_MAX = 85, SPLIT_DEFAULT = 50;
  var splitVal = loadNumber("alfa-code:split", SPLIT_DEFAULT, SPLIT_MIN, SPLIT_MAX);
  function setSplit(percent) {
    var v = Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, percent));
    splitVal = v;
    split.style.setProperty("--split", v);
    splitDiv.setAttribute("aria-valuenow", Math.round(v));
    splitDiv.setAttribute("aria-valuetext", Math.round(v) + " percent");
  }
  makeResizer(splitDiv, {
    percentOf: split,
    set: setSplit,
    current: function () { return splitVal; },
    default: SPLIT_DEFAULT,
    min: SPLIT_MIN,
    max: SPLIT_MAX,
    step: 2,
    onEnd: function () { save("alfa-code:split", splitVal); }
  });
  splitDiv.setAttribute("aria-valuemin", SPLIT_MIN);
  splitDiv.setAttribute("aria-valuemax", SPLIT_MAX);
  setSplit(splitVal);

  var tabs   = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = document.querySelectorAll(".tab-panel");
  function activateTab(tab) {
    tabs.forEach(function (t) {
      var isActive = t === tab;
      t.classList.toggle("active", isActive);
      t.setAttribute("aria-selected", isActive ? "true" : "false");
      t.tabIndex = isActive ? 0 : -1;
    });
    panels.forEach(function (p) { p.classList.remove("active"); });
    var target = document.getElementById("panel-" + tab.dataset.tab);
    if (target) target.classList.add("active");
    save("alfa-code:active-tab", tab.dataset.tab);
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (e.key === "ArrowLeft")  next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (e.key === "Home")       next = tabs[0];
      if (e.key === "End")        next = tabs[tabs.length - 1];
      if (next) { next.focus(); activateTab(next); e.preventDefault(); }
    });
  });
  var savedTabName = load("alfa-code:active-tab", "html");
  var initialTab = tabs.filter(function (tab) {
    return tab.dataset.tab === savedTabName;
  })[0] || tabs[0];
  if (initialTab) activateTab(initialTab);

  var dashboardNavButton = document.querySelector(".sidebar-nav:not(.sidebar-nav--bottom) a.active");

  function showMainView(view) {
    var showSettings = view === "settings";
    if (!editorView || !settingsView) return;

    editorView.hidden = showSettings;
    settingsView.hidden = !showSettings;
    editorView.setAttribute("aria-hidden", showSettings ? "true" : "false");
    settingsView.setAttribute("aria-hidden", showSettings ? "false" : "true");

    if (settingsNavButton) {
      settingsNavButton.classList.toggle("active", showSettings);
      if (showSettings) settingsNavButton.setAttribute("aria-current", "page");
      else settingsNavButton.removeAttribute("aria-current");
    }
    if (dashboardNavButton) dashboardNavButton.classList.toggle("active", !showSettings);

    if (showSettings) {
      var settingsTitle = document.getElementById("settingsTitle");
      if (settingsTitle) settingsTitle.focus();
    }
  }

  if (settingsNavButton) {
    settingsNavButton.addEventListener("click", function (event) {
      event.preventDefault();
      showMainView("settings");
    });
  }
  if (backToEditorButton) {
    backToEditorButton.addEventListener("click", function () {
      showMainView("editor");
    });
  }
  showMainView("editor");

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (rightSidebar.isOpen()) {
        rightSidebar.close();
        document.getElementById("rightToggle").focus();
      } else if (leftSidebar.isOpen()) {
        leftSidebar.close();
        document.getElementById("leftToggle").focus();
      }
    }
  });

  document.addEventListener("pointerdown", function (e) {
    if (window.innerWidth > 768) return;
    if (e.target.closest && e.target.closest(".sidebar")) return;
    if (leftSidebar.isOpen()) leftSidebar.close();
    if (rightSidebar.isOpen()) rightSidebar.close();
  });

  window.addEventListener("resize", function () {
    if (leftSidebar.isOpen() && window.innerWidth < 900) leftSidebar.close();
    if (rightSidebar.isOpen() && window.innerWidth < 900) rightSidebar.close();
    reconcileSidebarWidths();
  });
})();
