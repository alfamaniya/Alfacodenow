(function(global) {
  "use strict";
  var editors = {};
  var ready = false;
  function sync() {
    Object.keys(editors).forEach(function(key) {
      var editor = editors[key];
      if (editor.view && editor.view.state.doc.toString() !== editor.ta.value) {
        editor.view.dispatch({changes:{from:0,to:editor.view.state.doc.length,insert:editor.ta.value}});
      }
    });
  }
  function refresh() {
    Object.keys(editors).forEach(function(key) {
      if (editors[key].view) editors[key].view.requestMeasure();
    });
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
        var view = editors[key].view;
        if (view && view.state.doc.toString() !== textarea.value) {
          view.dispatch({changes:{from:0,to:view.state.doc.length,insert:textarea.value}});
        }
      });
    });
    if (!global.AlfaCodeCodeMirror) {
      console.error("[Alfa-Code] CodeMirror bundle unavailable.");
      return;
    }
    Object.keys(editors).forEach(function(key) {
      var editor = editors[key];
      editor.view = global.AlfaCodeCodeMirror.create(editor.host,key,editor.ta.value,function(value) {
        editor.ta.value = value;
        editor.ta.dispatchEvent(new Event("input",{bubbles:true}));
      });
    });
    refresh();
    document.dispatchEvent(new CustomEvent("alfa-editor-mode-changed",{detail:{mode:"codemirror"}}));
  }
  global.AlfaCodeEditorManager = {
    init:init,
    setMode:function(next) { return next === "codemirror"; },
    getMode:function() { return "codemirror"; },
    syncFromBuffers:sync,
    refresh:refresh
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init);
  else init();
})(window);
