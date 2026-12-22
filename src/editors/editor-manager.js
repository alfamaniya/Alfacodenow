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
