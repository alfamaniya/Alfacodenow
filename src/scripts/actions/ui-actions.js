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

    try {
      localStorage.setItem("alfa-code:active-tab", JSON.stringify(tab.dataset.tab));
    } catch (error) {
      console.warn("[Alfa-Code] Could not save preference: alfa-code:active-tab", error);
    }

    return { tab: tab.dataset.tab };
  }

  var dashboardNavButton = document.querySelector(
    ".sidebar-nav:not(.sidebar-nav--bottom) a.active"
  );

  function showMainView(view) {
    var showSettings = view === "settings";
    var editorView = document.getElementById("editorView");
    var settingsView = document.getElementById("settingsView");
    var settingsNavButton = document.getElementById("settingsNavButton");

    if (!editorView || !settingsView) {
      throw new Error("The requested application views are not available.");
    }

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

    return { view: showSettings ? "settings" : "editor" };
  }

  registry.registerGroup("ui", {
    "activate-tab": activateTab,
    "show-settings": function () { return showMainView("settings"); },
    "show-editor": function () { return showMainView("editor"); }
  });
})(window);
