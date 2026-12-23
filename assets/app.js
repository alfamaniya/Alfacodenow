/* ============ Central Action Registry ============ */
(function (global) {
  "use strict";

  var NAME_PATTERN = /^[a-z][A-Za-z0-9-]*$/;
  var groups = Object.create(null);
  var actions = Object.create(null);

  function validateName(value, label) {
    if (typeof value !== "string" || !NAME_PATTERN.test(value)) {
      throw new TypeError(label + " must start with a letter and contain only letters, numbers, or hyphens.");
    }
  }

  function actionKey(group, name) {
    return group + ":" + name;
  }

  function normalizeError(error) {
    return {
      code: "ACTION_FAILED",
      message: error && typeof error.message === "string"
        ? error.message
        : String(error)
    };
  }

  function registerGroup(name, handlers) {
    validateName(name, "Action group name");
    if (Object.prototype.hasOwnProperty.call(groups, name)) {
      throw new Error("Action group already registered: " + name);
    }

    var source = handlers === undefined || handlers === null ? {} : handlers;
    if (typeof source !== "object" || Array.isArray(source)) {
      throw new TypeError("Action group handlers must be an object.");
    }

    var entries = Object.keys(source).map(function (actionName) {
      validateName(actionName, "Action name");
      if (typeof source[actionName] !== "function") {
        throw new TypeError("Action handler must be a function: " + name + ":" + actionName);
      }
      return [actionName, source[actionName]];
    });

    groups[name] = true;
    entries.forEach(function (entry) {
      actions[actionKey(name, entry[0])] = entry[1];
    });
  }

  function register(group, name, handler) {
    validateName(group, "Action group name");
    validateName(name, "Action name");

    if (!Object.prototype.hasOwnProperty.call(groups, group)) {
      throw new Error("Register the action group before adding actions: " + group);
    }
    if (typeof handler !== "function") {
      throw new TypeError("Action handler must be a function: " + group + ":" + name);
    }

    var key = actionKey(group, name);
    if (Object.prototype.hasOwnProperty.call(actions, key)) {
      throw new Error("Action already registered: " + key);
    }
    actions[key] = handler;
  }

  function run(group, name, context) {
    var key;
    try {
      validateName(group, "Action group name");
      validateName(name, "Action name");
      key = actionKey(group, name);
    } catch (error) {
      return Promise.resolve({
        ok: false,
        status: "rejected",
        group: group,
        name: name,
        error: {
          code: "INVALID_ACTION_REFERENCE",
          message: error.message
        }
      });
    }

    if (!Object.prototype.hasOwnProperty.call(actions, key)) {
      return Promise.resolve({
        ok: false,
        status: "rejected",
        group: group,
        name: name,
        error: {
          code: "ACTION_NOT_FOUND",
          message: "Unknown action: " + key
        }
      });
    }

    var actionContext = context === undefined || context === null ? {} : context;
    return Promise.resolve()
      .then(function () {
        return actions[key](actionContext);
      })
      .then(function (value) {
        return {
          ok: true,
          status: "fulfilled",
          group: group,
          name: name,
          value: value
        };
      }, function (error) {
        return {
          ok: false,
          status: "rejected",
          group: group,
          name: name,
          error: normalizeError(error)
        };
      });
  }

  global.AlfaCodeActions = Object.freeze({
    version: 1,
    registerGroup: registerGroup,
    register: register,
    run: run,
    has: function (group, name) {
      if (typeof group !== "string" || typeof name !== "string") return false;
      return typeof actions[actionKey(group, name)] === "function";
    }
  });
})(window);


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
    if (["editor", "settings"].indexOf(view) === -1) {
      throw new TypeError("Unknown application view: " + view);
    }
    var views = {
      editor: document.getElementById("editorView"),
      settings: document.getElementById("settingsView"),
    };
    if (!views.editor || !views.settings) {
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

  function requestClearActive() {
    var activeTab = document.querySelector(".tab.active");
    var tabName = activeTab && activeTab.dataset ? activeTab.dataset.tab : "";
    if (["html", "css", "js"].indexOf(tabName) === -1) {
      throw new Error("The active editor tab could not be identified.");
    }
    if (typeof global.confirm !== "function") {
      throw new Error("Clear confirmation is not available in this browser.");
    }
    if (!global.confirm("Clear all content in the active " + tabName.toUpperCase() + " tab? Use Undo to restore the previous content.")) {
      return { cleared: false, cancelled: true };
    }
    return registry.run("editor", "clear", {
      scope: "active",
      tab: tabName
    }).then(function (result) {
      if (!result.ok) {
        throw new Error(result.error && result.error.message
          ? result.error.message
          : "The active tab could not be cleared.");
      }
      return result.value;
    });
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
        "Clear all HTML, CSS, and JavaScript tabs? Use Undo to restore the previous content."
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
    "format-document": function () {
      var manager = global.AlfaCodeEditorManager;
      if (!manager || typeof manager.formatActiveDocument !== "function") {
        throw new Error("The active editor is not ready to be formatted.");
      }
      return manager.formatActiveDocument();
    },
    "request-clear": requestClear,
    "request-clear-active": requestClearActive,
    "show-settings": function () { return showMainView("settings"); },
    "show-editor": function () { return showMainView("editor"); },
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
  var backToEditorButtons = document.querySelectorAll("[data-back-to-editor]");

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

  var formatButton = document.getElementById("editorFormatButton");
  if (formatButton) {
    formatButton.addEventListener("click", function () {
      runUIAction("format-document");
    });
  }

  var searchButton = document.getElementById("editorSearchButton");
  if (searchButton) {
    searchButton.addEventListener("click", function () {
      if (global.AlfaCodeEditorManager) global.AlfaCodeEditorManager.toggleSearchPanel();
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
  backToEditorButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      runUIAction("show-editor");
    });
  });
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


/* Project actions: export and reset operations. */
(function (global) {
  "use strict";
  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load first.");
  function download() {
    var editor = global.AlfaCodeEditorDOM;
    if (!editor) throw new Error("Editor is not ready.");
    var source = editor.html.value || "";
    var parsed = new DOMParser().parseFromString(source, "text/html");
    if (editor.css.value) {
      var styleNode = parsed.createElement("style");
      styleNode.textContent = editor.css.value;
      parsed.head.appendChild(styleNode);
    }
    if (editor.js.value) {
      var scriptNode = parsed.createElement("script");
      scriptNode.textContent = editor.js.value;
      parsed.body.appendChild(scriptNode);
    }
    var output = "<!doctype html>\n" + parsed.documentElement.outerHTML;
    var blob = new Blob([output], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "alfa-code-export.html";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return { downloaded: true, fileName: "alfa-code-export.html" };
  }
  function reset() {
    if (!global.confirm("Clear all HTML, CSS, and JavaScript editor content? Use Undo to restore the previous content.")) return { reset: false, cancelled: true };
    return registry.run("editor", "clear", { scope: "all" }).then(function (result) {
      if (!result.ok) throw result.error;
      return { reset: true };
    });
  }
  registry.registerGroup("project", { download: download, reset: reset });
  var downloadButton = document.getElementById("projectDownloadButton");
  var resetButton = document.getElementById("projectResetButton");
  if (downloadButton) downloadButton.addEventListener("click", function () {
    registry.run("project", "download").then(function (result) { if (!result.ok) console.error("[Alfa-Code] Download failed:", result.error); });
  });
  if (resetButton) resetButton.addEventListener("click", function () {
    registry.run("project", "reset").then(function (result) { if (!result.ok) console.error("[Alfa-Code] Reset failed:", result.error); });
  });
})(window);


/* Settings actions: global editor preferences and persistence. */
(function (global) {
  "use strict";
  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load first.");

  var STORAGE_KEY = "alfa-code:editor-settings";

  function normalize(value) {
    var codeMirror = global.AlfaCodeCodeMirror;
    if (!codeMirror || typeof codeMirror.normalizeEditorSettings !== "function") {
      throw new Error("Editor settings are not available.");
    }
    return codeMirror.normalizeEditorSettings(value);
  }

  function readSettings() {
    var defaults = global.AlfaCodeCodeMirror.DEFAULT_EDITOR_SETTINGS;
    var stored = null;
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) stored = JSON.parse(raw);
    } catch (error) {
      stored = null;
    }
    var settings = normalize(stored || defaults);
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn("[Alfa-Code] Could not save editor settings.", error);
    }
    return settings;
  }

  var current = readSettings();

  function applyApplicationTheme(theme) {
    var normalized = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", normalized);
    document.documentElement.style.colorScheme = normalized;
  }

  applyApplicationTheme(current.theme);

  function persistAndApply(next) {
    current = normalize(next);
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch (error) {
      console.warn("[Alfa-Code] Could not save editor settings.", error);
    }
    applyApplicationTheme(current.theme);
    if (global.AlfaCodeEditorManager &&
        typeof global.AlfaCodeEditorManager.applySettings === "function") {
      global.AlfaCodeEditorManager.applySettings(current);
    }
    return Object.assign({}, current);
  }

  function update(context) {
    var values = context && context.values && typeof context.values === "object"
      ? context.values
      : {};
    return persistAndApply(Object.assign({}, current, values));
  }

  registry.registerGroup("settings", {
    get: function () { return Object.assign({}, current); },
    update: update,
    reset: function () {
      return persistAndApply(global.AlfaCodeCodeMirror.DEFAULT_EDITOR_SETTINGS);
    }
  });

  global.AlfaCodeEditorSettings = Object.freeze({
    get: function () { return Object.assign({}, current); },
    update: function (values) { return update({ values: values }); }
  });

  function bindControl(id, key, readValue) {
    var control = document.getElementById(id);
    if (!control) return;
    control.addEventListener("change", function () {
      var value = readValue ? readValue(control) : control.value;
      update({ values: (function () {
        var result = {};
        result[key] = value;
        return result;
      })() });
    });
    if (key === "lineWrapping") control.checked = current.lineWrapping;
    else if (key === "tabSize") control.value = String(current.tabSize);
    else if (key === "indentUnit") control.value = current.indentUnit === "\t" ? "tab" : String(current.indentUnit.length);
    else if (key === "theme") control.value = current.theme;
  }

  function initializeSettingsUI() {
    bindControl("editorSettingLineWrapping", "lineWrapping", function (control) {
      return !!control.checked;
    });
    bindControl("editorSettingTabSize", "tabSize", function (control) {
      return Number(control.value);
    });
    bindControl("editorSettingIndentUnit", "indentUnit", function (control) {
      return control.value === "tab" ? "\t" : " ".repeat(Number(control.value));
    });
    bindControl("editorSettingTheme", "theme");
    var headerButton = document.getElementById("settingsButton");
    if (headerButton) {
      headerButton.addEventListener("click", function () {
        registry.run("ui", "show-settings");
      });
    }
  }

  initializeSettingsUI();
})(window);


/* UI controller logic and DOM event wiring are owned by actions/ui-actions.js.
 * This file remains as a stable build entry point for the modular source layout.
 */
(function (global) {
  "use strict";
  if (!global.AlfaCodeActions) {
    throw new Error("Action registry must load before UI interactions.");
  }
})(window);


/* ============ Editor DOM bridge ============ */
(function (global) {
  "use strict";

  var frame = document.getElementById("previewFrame");
  var taHtml = document.querySelector("#panel-html textarea");
  var taCss = document.querySelector("#panel-css textarea");
  var taJs = document.querySelector("#panel-js textarea");

  function showToast(msg, isError) {
    var container = document.getElementById("toastContainer");
    if (!container) return;

    while (container.children.length >= 4) {
      container.removeChild(container.firstChild);
    }

    var el = document.createElement("div");
    el.className = "toast" + (isError ? " toast--error" : "");
    el.setAttribute("role", isError ? "alert" : "status");
    el.textContent = String(msg);
    container.appendChild(el);

    var duration = isError
      ? 5000
      : Math.min(4500, Math.max(2600, String(msg).length * 32));
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transition = "opacity .25s";
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 250);
    }, duration);
  }

  if (!frame || !taHtml || !taCss || !taJs) {
    console.error("[Alfa-Code] Editor elements missing; aborting.");
    return;
  }

  global.AlfaCodeEditorDOM = Object.freeze({
    frame: frame,
    html: taHtml,
    css: taCss,
    js: taJs,
    showToast: showToast
  });
})(window);


/* ============ Editor and Preview Actions ============ */
(function (global) {
  "use strict";

  var dom = global.AlfaCodeEditorDOM;
  if (!dom || !dom.frame || !dom.html || !dom.css || !dom.js) {
    console.error("[Alfa-Code] Editor DOM bridge is not ready; actions were not registered.");
    return;
  }

  var frame = dom.frame;
  var taHtml = dom.html;
  var taCss = dom.css;
  var taJs = dom.js;
  var showToast = dom.showToast;
  /* ---------- Default demo content ---------- */
  var PREVIEW_COLOR_TOKENS = "/* Centralized project color and color-derived shadow tokens. */\n:root {\n  --c-preview-canvas: #fff;\n  --c-bg: #061a22;\n  --c-panel: #0a2830;\n  --c-panel-deep: #04141a;\n  --c-drawer: #0c2a35;\n  --c-drawer-deep: #040f14;\n  --c-editor: #082630;\n  --c-textarea: #041620;\n  --c-header-a: #061a22;\n  --c-header-b: #0d3845;\n  --c-turquoise: #45d8e8;\n  --c-turquoise-soft: #1faabb;\n  --c-glow: rgba(69, 216, 232, .42);\n  --c-glow-soft: rgba(69, 216, 232, .18);\n  --c-text: #d6f5fb;\n  --c-muted: #7fc0d0;\n  --c-border: #215b6c;\n  --c-overlay: rgba(2, 12, 18, .72);\n  --c-drawer-shadow: rgba(0, 0, 0, .65);\n  --c-shadow-toast: rgba(0, 0, 0, .4);\n  --c-shadow-overlay: rgba(0, 0, 0, .35);\n  --c-shadow-deep: rgba(0, 0, 0, .7);\n  --c-error: #c44;\n  --c-error-text: #ffb3b3;\n  --c-tint-02: rgba(69, 216, 232, .03);\n  --c-tint-05: rgba(69, 216, 232, .06);\n  --c-tint-06: rgba(69, 216, 232, .08);\n  --c-tint-09: rgba(69, 216, 232, .12);\n  --c-tint-14: rgba(69, 216, 232, .18);\n  --sh-b: inset 0 0 0 var(--bs) var(--c-border);\n  --sh-b-top: inset 0 var(--bs) 0 0 var(--c-border);\n  --sh-b-bottom: inset 0 var(--bs-neg) 0 0 var(--c-border);\n  --sh-b-left: inset var(--bs) 0 0 0 var(--c-border);\n  --sh-b-right: inset var(--bs-neg) 0 0 0 var(--c-border);\n  --sh-b-accent: inset 0 0 0 var(--bs) var(--c-turquoise-soft);\n  --sh-glow: 0 0 16px var(--c-glow);\n  --sh-glow-soft: 0 0 16px var(--c-glow-soft);\n  --sh-tab-active:\n      inset var(--bs) 0 0 0 var(--c-border),\n      inset var(--bs-neg) 0 0 0 var(--c-border),\n      inset 0 var(--accent-w) 0 0 var(--c-turquoise),\n      inset 0 var(--bs-neg) 0 0 var(--c-editor);\n  --c-editor-light-bg: #ffffff;\n  --c-editor-light-text: #1f2937;\n  --c-editor-light-gutter: #f3f4f6;\n  --c-editor-light-muted: #6b7280;\n  --c-editor-light-border: #d1d5db;\n  --c-editor-light-active: #f3f4f6;\n  --c-editor-light-selection: #bfdbfe;\n  --c-editor-light-syntax-text: #1f2937;\n  --c-editor-light-syntax-tag: #166534;\n  --c-editor-light-syntax-delimiter: #374151;\n  --c-editor-light-syntax-attribute: #6b21a8;\n  --c-editor-light-syntax-string: #9f1239;\n  --c-editor-light-syntax-comment: #475569;\n  --c-editor-light-syntax-property: #1d4ed8;\n  --c-editor-light-syntax-selector: #0f766e;\n  --c-editor-light-syntax-keyword: #7e22ce;\n  --c-editor-light-syntax-number: #92400e;\n  --c-editor-light-syntax-type: #115e59;\n}\n\nhtml[data-theme=\"dark\"] {\n  color-scheme: dark;\n}\n\nhtml[data-theme=\"light\"] {\n  color-scheme: light;\n  --c-preview-canvas: #f8fafc;\n  --c-bg: #edf3f6;\n  --c-panel: #ffffff;\n  --c-panel-deep: #e7eff3;\n  --c-drawer: #f7fafb;\n  --c-drawer-deep: #eaf1f4;\n  --c-editor: #f8fafc;\n  --c-textarea: #ffffff;\n  --c-header-a: #edf3f6;\n  --c-header-b: #dce8ed;\n  --c-turquoise: #066875;\n  --c-turquoise-soft: #087c8a;\n  --c-glow: rgba(8, 127, 144, .28);\n  --c-glow-soft: rgba(8, 127, 144, .10);\n  --c-text: #17313a;\n  --c-muted: #526a73;\n  --c-border: #9fb7c0;\n  --c-overlay: rgba(30, 55, 65, .38);\n  --c-drawer-shadow: rgba(57, 82, 91, .24);\n  --c-shadow-toast: rgba(57, 82, 91, .20);\n  --c-shadow-overlay: rgba(57, 82, 91, .20);\n  --c-shadow-deep: rgba(57, 82, 91, .28);\n  --c-error: #b42318;\n  --c-error-text: #7a271a;\n  --c-tint-02: rgba(8, 127, 144, .04);\n  --c-tint-05: rgba(8, 127, 144, .08);\n  --c-tint-06: rgba(8, 127, 144, .10);\n  --c-tint-09: rgba(8, 127, 144, .14);\n  --c-tint-14: rgba(8, 127, 144, .20);\n}\n";
  var DEFAULT_HTML = [
    '<div class="demo-card">',
    '  <h1>Hello, Alfa-Code!</h1>',
    '  <p>Edit the HTML, CSS, and JS tabs to see live changes.</p>',
    '  <button data-demo-btn>Click me</button>',
    '</div>'
  ].join('\n');

  var DEFAULT_CSS = [
    '.demo-card {',
    '  max-width: 420px;',
    '  margin: 0 auto;',
    '  padding: 24px;',
    '  background: var(--c-header-b);',
    '  border: 1px solid var(--c-turquoise);',
    '  border-radius: 12px;',
    '  color: var(--c-text);',
    '  font-family: system-ui, sans-serif;',
    '  box-shadow: var(--sh-glow-soft);',
    '}',
    '.demo-card h1 { color: var(--c-turquoise); margin: 0 0 12px; font-size: 20px; }',
    '.demo-card p  { color: var(--c-muted); margin: 0 0 16px; font-size: 14px; }',
    '[data-demo-btn] {',
    '  padding: 8px 20px;',
    '  background: var(--c-turquoise);',
    '  color: var(--c-textarea);',
    '  border: 0;',
    '  border-radius: 8px;',
    '  font-weight: 700;',
    '  cursor: pointer;',
    '  transition: transform .15s ease;',
    '}',
    '[data-demo-btn]:hover { transform: translateY(-1px); }'
  ].join('\n');

  var DEFAULT_JS = [
    "document.addEventListener('click', function (e) {",
    "  if (e.target.matches('[data-demo-btn]')) {",
    "    alert('Hello from Alfa-Code!');",
    "  }",
    "});"
  ].join('\n');

  /* ---------- Persistence ---------- */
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
      return false;
    }
  }
  function loadString(key, fallback) {
    var v = load(key, null);
    return typeof v === "string" ? v : fallback;
  }

  taHtml.value = loadString("alfa-code:html", DEFAULT_HTML);
  taCss.value  = loadString("alfa-code:css",  DEFAULT_CSS);
  taJs.value   = loadString("alfa-code:js",   DEFAULT_JS);

  var saveTimer = null;
  var storageWarningShown = false;

  function persistNow() {
    var htmlSaved = save("alfa-code:html", taHtml.value);
    var cssSaved = save("alfa-code:css", taCss.value);
    var jsSaved = save("alfa-code:js", taJs.value);
    var success = htmlSaved && cssSaved && jsSaved;

    if (!success && !storageWarningShown) {
      showToast(
        "Changes could not be saved in this browser. Copy or export your code before closing.",
        true
      );
      storageWarningShown = true;
      console.warn("[Alfa-Code] One or more editor buffers could not be saved.");
    } else if (success) {
      storageWarningShown = false;
    }
    return success;
  }

  function persist() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      persistNow();
      saveTimer = null;
    }, 400);
  }

  function flushPersist() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    return persistNow();
  }

  window.addEventListener("beforeunload", flushPersist);
  window.addEventListener("pagehide", flushPersist);

  /* ---------- HTML / CSS / JS splitting ---------- */
  var slotSequence = 0;
  function createSlotName(input, kind) {
    var name;
    do {
      slotSequence += 1;
      var randomPart = Math.random().toString(36).slice(2) || "0";
      var token = Date.now().toString(36) + "_" +
        slotSequence.toString(36) + "_" + randomPart;
      name = "__ALFACODE_" + kind + "_SLOT_" + token + "__";
    } while (input.indexOf(name) !== -1);
    return name;
  }

  function splitHTML(input) {
    if (!input) return { html: '', css: '', js: '' };

    var styles = [];
    var scripts = [];
    var cssSlotName = null;
    var jsSlotName = null;
    var parser = new DOMParser();
    var doc;

    try {
      doc = parser.parseFromString(input, 'text/html');
    } catch (e) {
      console.warn("[Alfa-Code] HTML parsing failed; keeping the original input.", e);
      return { html: input, css: '', js: '' };
    }

    function isWithinNoscript(node) {
      var parent = node.parentNode;
      while (parent && parent !== doc) {
        if (parent.nodeType === 1 &&
            parent.namespaceURI === "http://www.w3.org/1999/xhtml" &&
            String(parent.localName || "").toLowerCase() === "noscript") {
          return true;
        }
        parent = parent.parentNode;
      }
      return false;
    }

    // Keep fallback-only content intact; DOMParser may expose noscript descendants
    // as real elements because its HTML parsing context has scripting disabled.
    var styleNodes = Array.prototype.slice.call(doc.querySelectorAll('style')).filter(function (node) {
      return node.namespaceURI === "http://www.w3.org/1999/xhtml" &&
        !isWithinNoscript(node);
    });
    if (styleNodes.length === 1 && styleNodes[0].attributes.length === 0) {
      var styleNode = styleNodes[0];
      styles.push(styleNode.textContent || '');
      cssSlotName = createSlotName(input, "CSS");
      if (styleNode.parentNode) {
        styleNode.parentNode.replaceChild(doc.createComment(cssSlotName), styleNode);
      }
    }

    // A single bare inline classic script may move to JS, but its marker keeps its
    // original head/body position. Multiple, attributed, module, data, and external
    // scripts remain untouched to preserve type, execution order, and timing.
    var scriptNodes = Array.prototype.slice.call(doc.querySelectorAll('script')).filter(function (node) {
      return node.namespaceURI === "http://www.w3.org/1999/xhtml" &&
        !isWithinNoscript(node);
    });
    if (scriptNodes.length === 1) {
      var scriptNode = scriptNodes[0];
      if (scriptNode.attributes.length === 0 &&
          !scriptNode.src &&
          scriptNode.textContent &&
          scriptNode.textContent.trim()) {
        scripts.push(scriptNode.textContent);
        jsSlotName = createSlotName(input, "JS");
        if (scriptNode.parentNode) {
          scriptNode.parentNode.replaceChild(doc.createComment(jsSlotName), scriptNode);
        }
      }
    }

    var html;
    if (looksLikeFullDocument(input)) {
      var serialized = [];
      var serializer = new XMLSerializer();
      for (var i = 0; i < doc.childNodes.length; i++) {
        var node = doc.childNodes[i];
        if (node === doc.documentElement) {
          serialized.push(doc.documentElement.outerHTML);
        } else {
          serialized.push(serializer.serializeToString(node));
        }
      }
      html = serialized.join('');
    } else {
      var fragmentNodes = [];
      var serializer = new XMLSerializer();
      for (var j = 0; j < doc.childNodes.length; j++) {
        var fragmentNode = doc.childNodes[j];
        if (fragmentNode === doc.documentElement) {
          var headContent = doc.head ? doc.head.innerHTML : '';
          var bodyContent = doc.body ? doc.body.innerHTML : '';
          fragmentNodes.push(headContent + bodyContent);
        } else {
          fragmentNodes.push(serializer.serializeToString(fragmentNode));
        }
      }
      html = fragmentNodes.join('');
    }

    return {
      html: html,
      css: styles.map(function (styleText) { return styleText.trim(); }).join('\n\n'),
      js: scripts.map(function (scriptText) { return scriptText.trim(); }).join('\n\n')
    };
  }

  function looksLikeFullDocument(text) {
    return /<!doctype\s+html/i.test(text) || /<html[\s>]/i.test(text);
  }

  /* ---------- Render preview (BUG FIXED HERE) ---------- */
  /*
   * روش قبلی با Regex تلاش می‌کرد <style> را در <head> تزریق کند، اما اگر
   * سند HTML دارای DOCTYPE بود و تگ <html> یا <head> نداشت (مثل
   * <!DOCTYPE html><body>...</body>)، هیچ تطابقی پیدا نمی‌شد و CSS از دست
   * می‌رفت. راه‌حل: با DOMParser سند را نرمال می‌کنیم و سپس style/script را
   * در جای درست به درخت DOM اضافه می‌کنیم.
   */
  function buildDocument() {
    var html = taHtml.value || '';
    var css  = taCss.value  || '';
    var js   = taJs.value   || '';

    var safeCss = css.replace(/<\/style/gi, '<\\/style');
    var safeJs  = js.replace(/<\/script/gi, '<\\/script');

    var parser = new DOMParser();
    var doc = parser.parseFromString(html, 'text/html');

    if (!doc.querySelector('meta[charset]')) {
      var metaCharset = doc.createElement('meta');
      metaCharset.setAttribute('charset', 'utf-8');
      doc.head.insertBefore(metaCharset, doc.head.firstChild);
    }
    if (!doc.querySelector('meta[name="viewport"]')) {
      var metaViewport = doc.createElement('meta');
      metaViewport.setAttribute('name', 'viewport');
      metaViewport.setAttribute('content', 'width=device-width,initial-scale=1');
      doc.head.appendChild(metaViewport);
    }

    function findCommentSlots(kind) {
      var markerPattern = kind === "CSS"
        ? /^__ALFACODE_CSS_SLOT_[a-z0-9]+_[a-z0-9]+_[a-z0-9]+__$/i
        : /^__ALFACODE_JS_SLOT_[a-z0-9]+_[a-z0-9]+_[a-z0-9]+__$/i;
      var walker = doc.createTreeWalker(doc, 128);
      var matches = [];
      var node;
      while ((node = walker.nextNode())) {
        if (markerPattern.test(node.data)) matches.push(node);
      }
      return matches;
    }

    var tokenStyle = doc.createElement('style');
    tokenStyle.setAttribute('data-alfa-color-tokens', '');
    tokenStyle.textContent = PREVIEW_COLOR_TOKENS;
    doc.head.appendChild(tokenStyle);

    var cssStyle = doc.createElement('style');
    cssStyle.textContent = safeCss;
    var cssSlots = findCommentSlots("CSS");
    if (cssSlots.length) {
      var cssSlot = cssSlots[0];
      if (cssSlot.parentNode) {
        if (css.trim()) cssSlot.parentNode.replaceChild(cssStyle, cssSlot);
        else cssSlot.parentNode.removeChild(cssSlot);
      }
      for (var c = 1; c < cssSlots.length; c++) {
        if (cssSlots[c].parentNode) cssSlots[c].parentNode.removeChild(cssSlots[c]);
      }
    } else if (css.trim()) {
      doc.head.appendChild(cssStyle);
    }

    var previewScript = doc.createElement('script');
    previewScript.textContent =
      "(function(){function textOf(v){try{if(typeof v==='string')return v;if(v&&v.stack)return v.stack;var j=JSON.stringify(v);return j===undefined?String(v):j;}catch(_){return String(v);}}" +
      "['log','info','warn','error'].forEach(function(level){var original=console[level];console[level]=function(){var message=Array.prototype.map.call(arguments,textOf).join(' ').slice(0,1000);try{parent.postMessage({__alfaPreview:1,kind:'console',level:level,message:message},'*');}catch(_){}if(original)original.apply(console,arguments);};});})();" +
      "window.addEventListener('error',function(e){try{parent.postMessage({__alfaPreview:1,kind:'error',message:String(e.message||'Script error').slice(0,400)},'*');}catch(_){}});" +
      "window.addEventListener('unhandledrejection',function(e){var r=e.reason;var m=r&&r.message?r.message:r;try{parent.postMessage({__alfaPreview:1,kind:'error',message:String(m||'Unhandled promise rejection').slice(0,400)},'*');}catch(_){}});";
    doc.head.insertBefore(previewScript, doc.head.firstChild);

    var userScript = doc.createElement('script');
    userScript.textContent = safeJs;
    var jsSlots = findCommentSlots("JS");
    if (jsSlots.length) {
      var jsSlot = jsSlots[0];
      if (jsSlot.parentNode) {
        if (js.trim()) jsSlot.parentNode.replaceChild(userScript, jsSlot);
        else jsSlot.parentNode.removeChild(jsSlot);
      }
      for (var s = 1; s < jsSlots.length; s++) {
        if (jsSlots[s].parentNode) jsSlots[s].parentNode.removeChild(jsSlots[s]);
      }
    } else if (js.trim()) {
      doc.body.appendChild(userScript);
    }

    return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  }

  window.addEventListener("message", function (event) {
    if (event.source !== frame.contentWindow) return;
    var data = event.data;
    if (!data || data.__alfaPreview !== 1) return;

    if (data.kind === "console") {
      var level = ["log", "info", "warn", "error"].indexOf(data.level) !== -1
        ? data.level
        : "log";
      console[level]("[Alfa-Code Preview]", String(data.message || "").slice(0, 1000));
      return;
    }

    if (data.kind === "error") {
      showToast("Preview error: " + String(data.message || "Script execution failed").slice(0, 300), true);
    }
  });

  var timer = null;
  var lastRenderedDocument = null;
  var renderErrorShown = false;
  function render() {
    try {
      var output = buildDocument();
      if (output !== lastRenderedDocument) {
        frame.srcdoc = output;
        lastRenderedDocument = output;
      }
      renderErrorShown = false;
    } catch (err) {
      console.error("[Alfa-Code] Preview build failed:", err);
      if (!renderErrorShown) {
        showToast("Preview could not be updated. Check the HTML, CSS, and JavaScript input.", true);
        renderErrorShown = true;
      }
    }
  }
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(render, 250);
  }

  function applyImportedFile(text, fileName) {
    var parts = splitHTML(text);

    taHtml.value = parts.html || '';
    taCss.value = parts.css || '';
    taJs.value = parts.js || '';
    if (global.AlfaCodeEditorManager) global.AlfaCodeEditorManager.syncFromBuffers();
    persist();
    render();

    var htmlTab = document.getElementById("tab-html");
    if (htmlTab) htmlTab.click();

    var summary = "Imported" + (fileName ? " " + fileName : "") + " — ";
    var parts_list = [];
    if (parts.css) parts_list.push("CSS: " + parts.css.length + " chars");
    if (parts.js) parts_list.push("JS: " + parts.js.length + " chars");
    parts_list.push("HTML: " + parts.html.length + " chars");
    if (/<(?:style|script)\b/i.test(parts.html)) {
      parts_list.push("attributed or multiple Style/Script elements kept in HTML");
    }
    showToast(summary + parts_list.join(" · "));
    return {
      imported: true,
      htmlLength: parts.html.length,
      cssLength: parts.css.length,
      jsLength: parts.js.length
    };
  }

  /* ---------- Paste: auto-split full HTML ---------- */
  function appendExtractedBlock(target, incoming) {
    var block = String(incoming || "").trim();
    if (!block) return false;

    var current = target.value || "";
    var normalizedCurrent = current.replace(/\r\n/g, "\n").trim();
    var normalizedBlock = block.replace(/\r\n/g, "\n");
    var paddedCurrent = "\n\n" + normalizedCurrent + "\n\n";
    if (paddedCurrent.indexOf("\n\n" + normalizedBlock + "\n\n") !== -1) {
      return false;
    }

    target.value = current
      ? current.replace(/\s+$/, "") + "\n\n" + block
      : block;
    return true;
  }

  function pasteHTMLDocument(text, selectionStart, selectionEnd) {
    var parts;
    try {
      parts = splitHTML(text);
    } catch (err) {
      console.error("[Alfa-Code] Paste parsing failed:", err);
      showToast("Could not process the pasted HTML document.", true);
      return { pasted: false };
    }

    var start = Number.isFinite(selectionStart) ? selectionStart : taHtml.selectionStart;
    var end = Number.isFinite(selectionEnd) ? selectionEnd : taHtml.selectionEnd;
    var before = taHtml.value.substring(0, start);
    var after = taHtml.value.substring(end);
    var inserted = parts.html;
    taHtml.value = before + inserted + after;
    var newPos = before.length + inserted.length;
    taHtml.selectionStart = taHtml.selectionEnd = newPos;

    var cssAdded = appendExtractedBlock(taCss, parts.css);
    var jsAdded = appendExtractedBlock(taJs, parts.js);
    if (global.AlfaCodeEditorManager) global.AlfaCodeEditorManager.syncFromBuffers();

    persist();
    render();
    var message = "Pasted HTML split";
    if (/<(?:style|script)\b/i.test(parts.html)) {
      message += " — attributed or multiple Style/Script elements kept in HTML";
    } else if ((parts.css || parts.js) && !cssAdded && !jsAdded) {
      message += " — duplicate CSS/JS blocks were not added again";
    }
    showToast(message);
    return { pasted: true, htmlLength: inserted.length, cssAdded: cssAdded, jsAdded: jsAdded };
  }

  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load before editor actions.");

  registry.registerGroup("editor", {
    "clear": function (context) {
      var scope = context && context.scope;
      var targets;
      if (scope === "active") {
        var tabName = context && context.tab;
        var activeTarget = {
          html: taHtml,
          css: taCss,
          js: taJs
        }[tabName];
        if (!activeTarget) throw new TypeError("A valid active editor tab is required.");
        targets = [activeTarget];
      } else if (scope === "all") {
        targets = [taHtml, taCss, taJs];
      } else {
        throw new TypeError("Clear scope must be 'active' or 'all'.");
      }

      if (scope === "all" && global.AlfaCodeEditorManager &&
          typeof global.AlfaCodeEditorManager.resetAll === "function") {
        global.AlfaCodeEditorManager.resetAll();
      } else {
        targets.forEach(function (target) {
          target.value = "";
        });
        if (global.AlfaCodeEditorManager) global.AlfaCodeEditorManager.syncFromBuffers();
      }

      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      render();
      var saved = flushPersist();
      showToast(
        scope === "all"
          ? "All editor tabs cleared."
          : (context.tab.toUpperCase() + " tab cleared.")
      );
      return {
        cleared: true,
        scope: scope,
        tabs: scope === "all" ? ["html", "css", "js"] : [context.tab],
        saved: saved
      };
    },
    "buffer-changed": function () {
      schedule();
      persist();
      return { scheduled: true, persisted: true };
    },
    "paste-html-document": function (context) {
      if (!context || typeof context.text !== "string") {
        throw new TypeError("Pasted HTML text is required.");
      }
      return pasteHTMLDocument(
        context.text,
        context.selectionStart,
        context.selectionEnd
      );
    },
    "import-html-document": function (context) {
      if (!context || typeof context.text !== "string") {
        throw new TypeError("Imported HTML text is required.");
      }
      return applyImportedFile(context.text, context.fileName);
    }
  });

  function dispatchEditorAction(name, context) {
    return registry.run("editor", name, context).then(function (result) {
      if (!result.ok) {
        console.error("[Alfa-Code] Editor action failed:", result.error.code, result.error.message);
      }
      return result;
    });
  }

  [taHtml, taCss, taJs].forEach(function (ta) {
    ta.addEventListener("input", function () {
      dispatchEditorAction("buffer-changed", { target: ta });
    });
  });

  var htmlEditor = taHtml;
  if (htmlEditor) {
    htmlEditor.addEventListener("paste", function (event) {
      var clipboard = event.clipboardData || global.clipboardData;
      if (!clipboard) return;

      var text = clipboard.getData("text/plain");
      if (!text || !looksLikeFullDocument(text)) return;

      event.preventDefault();
      return dispatchEditorAction("paste-html-document", {
        text: text,
        selectionStart: htmlEditor.selectionStart,
        selectionEnd: htmlEditor.selectionEnd
      });
    });
  }

  /* ---------- Initial render ---------- */
  render();
})(window);


/* File actions: HTML file validation, reading, and import events. */
(function (global) {
  "use strict";

  var registry = global.AlfaCodeActions;
  var dom = global.AlfaCodeEditorDOM;
  if (!registry) throw new Error("Action registry must load first.");
  if (!dom || !dom.html || typeof dom.showToast !== "function") {
    throw new Error("Editor DOM bridge is not ready.");
  }

  var htmlEditor = dom.html;
  var showToast = dom.showToast;
  var MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024;

  function readHtmlFile(file) {
    if (!file) return Promise.resolve({ imported: false, reason: "missing-file" });

    var isHtml = /\.html?$/i.test(file.name || "") ||
      file.type === "text/html" ||
      file.type === "application/xhtml+xml";
    if (!isHtml) {
      showToast("Please import an HTML file (.html or .htm).", true);
      return Promise.resolve({ imported: false, reason: "invalid-type" });
    }

    if (file.size > MAX_IMPORT_FILE_BYTES) {
      showToast("The HTML file is larger than the 10 MB import limit.", true);
      return Promise.resolve({ imported: false, reason: "file-too-large" });
    }

    return new Promise(function (resolve) {
      var reader;
      try {
        reader = new FileReader();
      } catch (error) {
        console.error("[Alfa-Code] FileReader could not start:", error);
        showToast("Could not open the HTML file.", true);
        resolve({ imported: false, reason: "reader-unavailable" });
        return;
      }

      reader.onload = function () {
        registry.run("editor", "import-html-document", {
          text: String(reader.result || ""),
          fileName: file.name
        }).then(function (result) {
          if (!result.ok) {
            console.error("[Alfa-Code] Import failed:", result.error);
            showToast(
              "Import failed: " + (result.error && result.error.message ? result.error.message : "unknown error"),
              true
            );
          }
          resolve(result);
        });
      };

      reader.onerror = function () {
        console.error("[Alfa-Code] FileReader error:", reader.error);
        showToast("Could not read the HTML file.", true);
        resolve({ imported: false, reason: "read-error" });
      };

      reader.onabort = function () {
        showToast("HTML file reading was cancelled.", true);
        resolve({ imported: false, reason: "aborted" });
      };

      try {
        reader.readAsText(file);
      } catch (error) {
        console.error("[Alfa-Code] FileReader could not start:", error);
        showToast("Could not open the HTML file.", true);
        resolve({ imported: false, reason: "read-start-failed" });
      }
    });
  }

  registry.registerGroup("file", {
    "import-html": function (context) {
      if (!context || !context.file) {
        throw new TypeError("An HTML file is required.");
      }
      return readHtmlFile(context.file);
    }
  });

  function dispatchFile(file) {
    if (!file) return Promise.resolve(null);
    return registry.run("file", "import-html", { file: file }).then(function (result) {
      if (!result.ok) {
        console.error("[Alfa-Code] File action failed:", result.error.code, result.error.message);
      }
      return result;
    });
  }

  var importFile = document.getElementById("importFile");
  var importButton = document.getElementById("projectImportButton");

  if (importFile) {
    importFile.addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      var result = dispatchFile(file);
      event.target.value = "";
      return result;
    });
  }

  if (importButton && importFile) {
    importButton.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        importButton.click();
      }
    });
  }

  if (htmlEditor) {
    htmlEditor.addEventListener("dragover", function (event) {
      if (event.dataTransfer && event.dataTransfer.types &&
          Array.prototype.indexOf.call(event.dataTransfer.types, "Files") !== -1) {
        event.preventDefault();
        htmlEditor.classList.add("is-dragover");
      }
    });

    ["dragleave", "dragend"].forEach(function (eventName) {
      htmlEditor.addEventListener(eventName, function () {
        htmlEditor.classList.remove("is-dragover");
      });
    });
  }

  document.addEventListener("dragover", function (event) {
    if (event.dataTransfer && event.dataTransfer.types &&
        Array.prototype.indexOf.call(event.dataTransfer.types, "Files") !== -1) {
      event.preventDefault();
      if (event.dataTransfer.dropEffect !== undefined) event.dataTransfer.dropEffect = "copy";
    }
  });

  document.addEventListener("drop", function (event) {
    var files = event.dataTransfer && event.dataTransfer.files;
    if (!files || !files.length) return;
    event.preventDefault();
    if (htmlEditor) htmlEditor.classList.remove("is-dragover");
    return dispatchFile(files[0]);
  });
})(window);


(function(global) {
  "use strict";
  var editors = {};
  var ready = false;
  var coordinatedReset = null;
  var tabKeys = ["html", "css", "js"];
  function dispatchBufferSync(editor) {
    if (!editor.view || editor.view.state.doc.toString() === editor.ta.value) return false;
    var transaction = {
      changes: {
        from: 0,
        to: editor.view.state.doc.length,
        insert: editor.ta.value
      }
    };
    var codeMirror = global.AlfaCodeCodeMirror;
    if (codeMirror && codeMirror.isolateHistory) {
      transaction.annotations = codeMirror.isolateHistory.of("full");
    }
    editor.view.dispatch(transaction);
    return true;
  }
  function sync() {
    Object.keys(editors).forEach(function(key) {
      dispatchBufferSync(editors[key]);
    });
    updateHistoryButtons();
  }
  function refresh() {
    Object.keys(editors).forEach(function(key) {
      if (editors[key].view) editors[key].view.requestMeasure();
    });
    updateHistoryButtons();
  }
  function activeEditor() {
    var activeTab = document.querySelector(".tab.active");
    var key = activeTab && activeTab.dataset ? activeTab.dataset.tab : "html";
    return editors[key] || null;
  }
  function readBuffers() {
    var values = {};
    tabKeys.forEach(function(key) {
      values[key] = editors[key] ? editors[key].ta.value : "";
    });
    return values;
  }
  function buffersMatch(values) {
    if (!values) return false;
    return tabKeys.every(function(key) {
      return !!editors[key] && editors[key].ta.value === values[key];
    });
  }
  function applyBuffers(values) {
    tabKeys.forEach(function(key) {
      if (editors[key]) editors[key].ta.value = values[key];
    });
    sync();
  }
  function resetAll() {
    var before = readBuffers();
    var after = { html: "", css: "", js: "" };
    coordinatedReset = { before: before, after: after, phase: "applied" };
    applyBuffers(after);
    return true;
  }
  function runCoordinatedHistory(command) {
    if (!coordinatedReset) return false;
    if (command === "undo" && coordinatedReset.phase === "applied" &&
        buffersMatch(coordinatedReset.after)) {
      applyBuffers(coordinatedReset.before);
      coordinatedReset.phase = "undone";
      updateHistoryButtons();
      return true;
    }
    if (command === "redo" && coordinatedReset.phase === "undone" &&
        buffersMatch(coordinatedReset.before)) {
      applyBuffers(coordinatedReset.after);
      coordinatedReset.phase = "applied";
      updateHistoryButtons();
      return true;
    }
    return false;
  }
  function canRunCoordinatedHistory(command) {
    if (!coordinatedReset) return false;
    return command === "undo"
      ? coordinatedReset.phase === "applied" && buffersMatch(coordinatedReset.after)
      : coordinatedReset.phase === "undone" && buffersMatch(coordinatedReset.before);
  }
  function runHistoryCommand(command) {
    var editor = activeEditor();
    var codeMirror = global.AlfaCodeCodeMirror;
    if (runCoordinatedHistory(command)) return true;
    if (!editor || !editor.view || !codeMirror || typeof codeMirror[command] !== "function") return false;
    return codeMirror[command](editor.view);
  }
  function toggleSearchPanel() {
    var editor = activeEditor();
    var codeMirror = global.AlfaCodeCodeMirror;
    if (!editor || !editor.view || !codeMirror) return false;
    if (typeof codeMirror.searchPanelOpen === "function" &&
        codeMirror.searchPanelOpen(editor.view.state)) {
      if (typeof codeMirror.closeSearchPanel !== "function") return false;
      return codeMirror.closeSearchPanel(editor.view);
    }
    if (typeof codeMirror.openSearchPanel !== "function") return false;
    return codeMirror.openSearchPanel(editor.view);
  }
  function formatActiveDocument() {
    var editor = activeEditor();
    var language = tabKeys.filter(function (key) {
      return editors[key] === editor;
    })[0];
    var codeMirror = global.AlfaCodeCodeMirror;
    var bridge = global.AlfaCodeEditorDOM;

    function notify(message, isError) {
      if (bridge && typeof bridge.showToast === "function") bridge.showToast(message, !!isError);
    }

    if (!editor || !editor.view || !language || !codeMirror ||
        typeof codeMirror.formatDocument !== "function") {
      notify("The active document is not ready to be formatted.", true);
      return Promise.resolve({ formatted: false });
    }

    return codeMirror.formatDocument(editor.view, language).then(function (changed) {
      updateHistoryButtons();
      notify(changed ? "Active document formatted." : "Document is already formatted.");
      return { formatted: !!changed, language: language };
    }).catch(function (error) {
      console.error("[Alfa-Code] Format Document failed:", error);
      notify("Could not format the active document. Check its syntax and try again.", true);
      return { formatted: false, error: true, language: language };
    });
  }

  function applySettings(settings) {
    var codeMirror = global.AlfaCodeCodeMirror;
    if (!codeMirror || typeof codeMirror.applySettings !== "function") return false;
    Object.keys(editors).forEach(function(key) {
      if (editors[key].view) codeMirror.applySettings(editors[key].view, settings);
    });
    return true;
  }

  function updateHistoryButtons() {
    var undoButton = document.getElementById("editorUndoButton");
    var redoButton = document.getElementById("editorRedoButton");
    if (!undoButton || !redoButton) return;
    var editor = activeEditor();
    var view = editor && editor.view;
    var history = view && view.state;
    var codeMirror = global.AlfaCodeCodeMirror;
    undoButton.disabled = !canRunCoordinatedHistory("undo") && (!history || !codeMirror || !codeMirror.undoDepth || codeMirror.undoDepth(history) === 0);
    redoButton.disabled = !canRunCoordinatedHistory("redo") && (!history || !codeMirror || !codeMirror.redoDepth || codeMirror.redoDepth(history) === 0);
  }
  function init() {
    if (ready) return;
    ready = true;
    var ids = {html:"panel-html",css:"panel-css",js:"panel-js"};
    Object.keys(ids).forEach(function(key) {
      var panel = document.getElementById(ids[key]);
      var textarea = panel && panel.querySelector("textarea");
      if (!textarea) return;
      var host = document.createElement("div");
      host.className = "cm-editor-host";
      panel.appendChild(host);
      textarea.hidden = true;
      editors[key] = {ta:textarea,host:host,view:null};
      textarea.addEventListener("input", function() {
        dispatchBufferSync(editors[key]);
        updateHistoryButtons();
      });
    });
    if (!global.AlfaCodeCodeMirror) {
      console.error("[Alfa-Code] CodeMirror bundle unavailable.");
      return;
    }
    Object.keys(editors).forEach(function(key) {
      var editor = editors[key];
      var settings = global.AlfaCodeEditorSettings && typeof global.AlfaCodeEditorSettings.get === "function"
        ? global.AlfaCodeEditorSettings.get()
        : undefined;
      editor.view = global.AlfaCodeCodeMirror.create(editor.host,key,editor.ta.value,function(value) {
        editor.ta.value = value;
        editor.ta.dispatchEvent(new Event("input",{bubbles:true}));
        updateHistoryButtons();
      }, settings);
    });
    var undoButton = document.getElementById("editorUndoButton");
    var redoButton = document.getElementById("editorRedoButton");
    if (undoButton) undoButton.addEventListener("click", function() { runHistoryCommand("undo"); updateHistoryButtons(); });
    if (redoButton) redoButton.addEventListener("click", function() { runHistoryCommand("redo"); updateHistoryButtons(); });
    refresh();
    document.dispatchEvent(new CustomEvent("alfa-editor-mode-changed",{detail:{mode:"codemirror"}}));
  }
  global.AlfaCodeEditorManager = {
    init:init,
    setMode:function(next) { return next === "codemirror"; },
    getMode:function() { return "codemirror"; },
    syncFromBuffers:sync,
    resetAll:resetAll,
    refresh:refresh,
    undo:function() { return runHistoryCommand("undo"); },
    redo:function() { return runHistoryCommand("redo"); },
    toggleSearchPanel:toggleSearchPanel,
    formatActiveDocument:formatActiveDocument,
    applySettings:applySettings
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init);
  else init();
})(window);

