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
