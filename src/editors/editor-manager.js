(function (global) {
  "use strict";

  var editors = {};
  var mode = localStorage.getItem("alfa-code:editor-mode") || "simple";
  var initialized = false;

  function getPanels() {
    return {
      html: document.getElementById("panel-html"),
      css: document.getElementById("panel-css"),
      js: document.getElementById("panel-js")
    };
  }

  function syncFromBuffers() {
    Object.keys(editors).forEach(function (key) {
      var textarea = editors[key].textarea;
      var view = editors[key].view;
      if (view && view.state.doc.toString() !== textarea.value) {
        view.dispatch({
          changes: {
            from: 0,
            to: view.state.doc.length,
            insert: textarea.value
          }
        });
      }
    });
  }

  function setMode(nextMode) {
    if (nextMode !== "simple" && nextMode !== "codemirror") return;
    mode = nextMode;
    localStorage.setItem("alfa-code:editor-mode", mode);

    Object.keys(editors).forEach(function (key) {
      var item = editors[key];
      item.textarea.hidden = mode === "codemirror";
      item.host.hidden = mode !== "codemirror";
      if (mode === "codemirror" && item.view) {
        item.view.requestMeasure();
      }
    });

    document.dispatchEvent(new CustomEvent("alfa-editor-mode-changed", {
      detail: { mode: mode }
    }));
  }

  function init() {
    if (initialized) return;
    initialized = true;

    var panels = getPanels();
    Object.keys(panels).forEach(function (key) {
      var panel = panels[key];
      if (!panel) return;

      var textarea = panel.querySelector("textarea");
      if (!textarea) return;

      var host = document.createElement("div");
      host.className = "cm-editor-host";
      host.hidden = true;
      panel.appendChild(host);

      editors[key] = {
        textarea: textarea,
        host: host,
        view: null
      };

      textarea.addEventListener("input", function () {
        var item = editors[key];
        if (item.view && item.view.state.doc.toString() !== textarea.value) {
          item.view.dispatch({
            changes: {
              from: 0,
              to: item.view.state.doc.length,
              insert: textarea.value
            }
          });
        }
      });
    });

    if (global.AlfaCodeCodeMirror) {
      Object.keys(editors).forEach(function (key) {
        var item = editors[key];
        item.view = global.AlfaCodeCodeMirror.create(
          item.host,
          key,
          item.textarea.value,
          function (value) {
            item.textarea.value = value;
            item.textarea.dispatchEvent(new Event("input", { bubbles: true }));
          }
        );
      });
    }

    setMode(mode);
  }

  global.AlfaCodeEditorManager = {
    init: init,
    setMode: setMode,
    getMode: function () { return mode; },
    syncFromBuffers: syncFromBuffers
  };
})(window);
