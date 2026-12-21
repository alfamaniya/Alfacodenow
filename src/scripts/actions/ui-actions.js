/* UI actions: navigation, tabs, dialogs, and interface-level behavior. */
(function (global) {
  "use strict";

  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load first.");

  function activateTab(context) {
    var tab = context && context.tab;
    if (!tab || tab.nodeType !== 1 || !tab.dataset || !tab.dataset.tab) {
      throw new TypeError("A valid code tab element is required.");
    }

    var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
    var panels = document.querySelectorAll(".tab-panel");

    tabs.forEach(function (item) {
      var isActive = item === tab;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-selected", isActive ? "true" : "false");
      item.tabIndex = isActive ? 0 : -1;
    });

    panels.forEach(function (panel) {
      panel.classList.remove("active");
    });

    var target = document.getElementById("panel-" + tab.dataset.tab);
    if (target) target.classList.add("active");
    if (global.AlfaCodeEditorManager) global.AlfaCodeEditorManager.refresh();

    try {
      localStorage.setItem("alfa-code:active-tab", JSON.stringify(tab.dataset.tab));
    } catch (error) {
      console.warn("[Alfa-Code] Could not save preference: alfa-code:active-tab", error);
    }

    return { tab: tab.dataset.tab };
  }

  var dashboardNavButton = document && typeof document.querySelector === "function"
    ? document.querySelector(".sidebar-nav:not(.sidebar-nav--bottom) a.active")
    : null;

  function showMainView(view) {
    if (["editor", "settings", "tools"].indexOf(view) === -1) {
      throw new TypeError("Unknown application view: " + view);
    }
    var views = {
      editor: document.getElementById("editorView"),
      settings: document.getElementById("settingsView"),
      tools: document.getElementById("toolsView")
    };
    if (!views.editor || !views.settings || !views.tools) {
      throw new Error("The requested application views are not available.");
    }
    Object.keys(views).forEach(function(name) {
      var active = name === view;
      views[name].hidden = !active;
      views[name].setAttribute("aria-hidden", active ? "false" : "true");
    });
    var settingsNavButton = document.getElementById("settingsNavButton");
    if (settingsNavButton) {
      settingsNavButton.classList.toggle("active", view === "settings");
      if (view === "settings") settingsNavButton.setAttribute("aria-current", "page");
      else settingsNavButton.removeAttribute("aria-current");
    }
    if (dashboardNavButton) dashboardNavButton.classList.toggle("active", view === "editor");
    if (view !== "editor") {
      var title = document.getElementById(view + "Title");
      if (title) title.focus();
    }
    return { view: view };
  }

  function getSidebarController(context) {
    var side = context && context.side;
    if (side !== "left" && side !== "right") {
      throw new TypeError("A sidebar side of 'left' or 'right' is required.");
    }

    var ui = global.AlfaCodeUI;
    var controller = ui && ui.sidebars && ui.sidebars[side];
    if (!controller) throw new Error("Sidebar controller is not ready: " + side);
    return { side: side, controller: controller };
  }

  function requestClear() {
    var activeTab = document.querySelector(".tab.active");
    var tabName = activeTab && activeTab.dataset ? activeTab.dataset.tab : "";
    if (["html", "css", "js"].indexOf(tabName) === -1) {
      throw new Error("The active editor tab could not be identified.");
    }
    if (typeof global.confirm !== "function") {
      throw new Error("Clear confirmation is not available in this browser.");
    }

    var clearActive = global.confirm(
      "Clear only the active " + tabName.toUpperCase() +
      " tab?\\n\\nChoose Cancel to clear all tabs."
    );
    var scope = "active";
    if (!clearActive) {
      var clearAll = global.confirm(
        "Clear all HTML, CSS, and JavaScript tabs? This cannot be undone."
      );
      if (!clearAll) return { cleared: false, cancelled: true };
      scope = "all";
    }

    return registry.run("editor", "clear", {
      scope: scope,
      tab: tabName
    }).then(function (result) {
      if (!result.ok) {
        throw new Error(result.error && result.error.message
          ? result.error.message
          : "The editor could not be cleared.");
      }
      return result.value;
    });
  }

  registry.registerGroup("ui", {
    "activate-tab": activateTab,
    "request-clear": requestClear,
    "show-settings": function () { return showMainView("settings"); },
    "show-editor": function () { return showMainView("editor"); },
    "show-tools": function () { return showMainView("tools"); },
    "reveal-sidebar": function (context) {
      var item = getSidebarController(context);
      item.controller.reveal();
      return { side: item.side, open: item.controller.isOpen(), pinned: false };
    },
    "toggle-sidebar": function (context) {
      var item = getSidebarController(context);
      item.controller.toggle();
      return { side: item.side, open: item.controller.isOpen() };
    },
    "close-sidebar": function (context) {
      var item = getSidebarController(context);
      item.controller.close();
      return { side: item.side, open: item.controller.isOpen() };
    },
    "close-open-sidebars": function () {
      var ui = global.AlfaCodeUI;
      if (!ui || !ui.sidebars) throw new Error("Sidebar controllers are not ready.");
      var closed = [];
      ["left", "right"].forEach(function (side) {
        var controller = ui.sidebars[side];
        if (controller && controller.isOpen()) {
          controller.close();
          closed.push(side);
        }
      });
      return { closed: closed };
    }
  });

  function initializeUIControllers() {
    if (!document || typeof document.getElementById !== "function" || !document.documentElement) {
      return false;
    }

    var requiredElements = [
      "main", "split", "splitDivider",
      "sidebarLeft", "sidebarRight",
      "leftToggle", "rightToggle",
      "leftResizer", "rightResizer"
    ];
    for (var i = 0; i < requiredElements.length; i++) {
      if (!document.getElementById(requiredElements[i])) return false;
    }


  function runUIAction(name, context) {
    return window.AlfaCodeActions.run("ui", name, context).then(function (result) {
      if (!result.ok) {
        console.error("[Alfa-Code] UI action failed:", result.error.code, result.error.message);
      }
      return result;
    });
  }
  var root    = document.documentElement;
  var main    = document.getElementById("main");
  var split   = document.getElementById("split");
  var splitDiv = document.getElementById("splitDivider");
  var settingsNavButton = document.getElementById("settingsNavButton");
  var backToEditorButton = document.getElementById("backToEditorButton");
  var toolsButton = document.getElementById("toolsButton");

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
      var direction = opts.reverse ? -1 : 1;
      if (e.key === "ArrowLeft")  { opts.set(cur - step * direction); e.preventDefault(); if (opts.onEnd) opts.onEnd(); }
      if (e.key === "ArrowRight") { opts.set(cur + step * direction); e.preventDefault(); if (opts.onEnd) opts.onEnd(); }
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
        if (!pinned) runUIAction("close-sidebar", { side: side });
        closeTimer = null;
      }, 250);
    }

    toggle.addEventListener("click", function () {
      runUIAction("toggle-sidebar", { side: side });
    });

    sidebar.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      if (isMobile()) return;
      if (Date.now() < suppressHoverUntil) return;
      cancelClose();
      if (!isOpen) runUIAction("reveal-sidebar", { side: side });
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
      toggle: function () {
        cancelClose();
        if (pinned) {
          pinned = false;
          applyOpen(false);
          suppressHoverUntil = Date.now() + 500;
        } else {
          pinned = true;
          applyOpen(true);
        }
      },
      reveal: function () { applyOpen(true); },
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

  window.AlfaCodeUI = Object.freeze({
    sidebars: Object.freeze({ left: leftSidebar, right: rightSidebar })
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

  var clearButton = document.getElementById("clearBtn");
  if (clearButton) {
    clearButton.addEventListener("click", function () {
      runUIAction("request-clear");
    });
  }

  var tabs   = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = document.querySelectorAll(".tab-panel");
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { runUIAction("activate-tab", { tab: tab }); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (e.key === "ArrowLeft")  next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (e.key === "Home")       next = tabs[0];
      if (e.key === "End")        next = tabs[tabs.length - 1];
      if (next) { next.focus(); runUIAction("activate-tab", { tab: next }); e.preventDefault(); }
    });
  });
  var savedTabName = load("alfa-code:active-tab", "html");
  var initialTab = tabs.filter(function (tab) {
    return tab.dataset.tab === savedTabName;
  })[0] || tabs[0];
  if (initialTab) runUIAction("activate-tab", { tab: initialTab });

  if (settingsNavButton) {
    settingsNavButton.addEventListener("click", function (event) {
      event.preventDefault();
      runUIAction("show-settings");
    });
  }
  if (toolsButton) {
    toolsButton.addEventListener("click", function () {
      runUIAction("show-tools");
    });
  }

  var toolNavItems = Array.prototype.slice.call(document.querySelectorAll("[data-tools-target]"));
  var toolPanels = Array.prototype.slice.call(document.querySelectorAll("[data-tools-panel]"));
  toolNavItems.forEach(function (item) {
    item.addEventListener("click", function () {
      var target = item.getAttribute("data-tools-target");
      toolNavItems.forEach(function (navItem) {
        navItem.setAttribute("aria-pressed", navItem === item ? "true" : "false");
      });
      toolPanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-tools-panel") !== target;
      });
    });
  });

  var toolsDownloadButton = document.getElementById("toolsDownloadButton");
  if (toolsDownloadButton) {
    toolsDownloadButton.addEventListener("click", function () {
      var editor = window.AlfaCodeEditorDOM;
      if (!editor) return;
      var includeCss = document.getElementById("toolsIncludeCss").checked;
      var includeJs = document.getElementById("toolsIncludeJs").checked;
      var source = editor.html.value || "";
      var output;
      if (/<html[\\s>]/i.test(source) || /<!doctype\\s+html/i.test(source)) {
        var parsed = new DOMParser().parseFromString(source, "text/html");
        if (includeCss && editor.css.value) {
          var styleNode = parsed.createElement("style");
          styleNode.textContent = editor.css.value;
          parsed.head.appendChild(styleNode);
        }
        if (includeJs && editor.js.value) {
          var scriptNode = parsed.createElement("script");
          scriptNode.textContent = editor.js.value;
          parsed.body.appendChild(scriptNode);
        }
        output = "<!doctype html>\\n" + parsed.documentElement.outerHTML;
      } else {
        var style = includeCss && editor.css.value ? "<style>\\n" + editor.css.value + "\\n</style>" : "";
        var script = includeJs && editor.js.value ? "<script>\\n" + editor.js.value + "\\n<\\/script>" : "";
        output = "<!doctype html>\\n<html lang=\\"en\\">\\n<head>\\n<meta charset=\\"UTF-8\\">\\n<meta name=\\"viewport\\" content=\\"width=device-width, initial-scale=1\\">\\n" + style + "\\n</head>\\n<body>\\n" + source + "\\n" + script + "\\n</body>\\n</html>";
      }
      var blob = new Blob([output], { type: "text/html;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "alfa-code-export.html";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
  }

  var toolsResetButton = document.getElementById("toolsResetButton");
  if (toolsResetButton) {
    toolsResetButton.addEventListener("click", function () {
      if (!window.confirm("Clear all HTML, CSS, and JavaScript editor content? This cannot be undone.")) return;
      window.AlfaCodeActions.run("editor", "clear", { scope: "all" }).then(function (result) {
        if (!result.ok) console.error("[Alfa-Code] Reset failed:", result.error);
      });
    });
  }
  if (backToEditorButton) {
    backToEditorButton.addEventListener("click", function () {
      runUIAction("show-editor");
    });
  }
  runUIAction("show-editor");

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (rightSidebar.isOpen()) {
        runUIAction("close-sidebar", { side: "right" });
        document.getElementById("rightToggle").focus();
      } else if (leftSidebar.isOpen()) {
        runUIAction("close-sidebar", { side: "left" });
        document.getElementById("leftToggle").focus();
      }
    }
  });

  document.addEventListener("pointerdown", function (e) {
    if (window.innerWidth > 768) return;
    if (e.target.closest && e.target.closest(".sidebar")) return;
    runUIAction("close-open-sidebars");
  });

  window.addEventListener("resize", function () {
    if (leftSidebar.isOpen() && window.innerWidth < 900) {
      runUIAction("close-sidebar", { side: "left" });
    }
    if (rightSidebar.isOpen() && window.innerWidth < 900) {
      runUIAction("close-sidebar", { side: "right" });
    }
    reconcileSidebarWidths();
  });

    return true;
  }

  initializeUIControllers();
})(window);
