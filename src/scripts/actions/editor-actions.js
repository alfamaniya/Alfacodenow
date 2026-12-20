/* Editor actions: code-buffer and editor-operation behavior. */
(function (global) {
  "use strict";

  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load first.");

  function runEditorAction(name, context) {
    return registry.run("editor", name, context).then(function (result) {
      if (!result.ok) {
        console.error("[Alfa-Code] Editor action failed:", result.error.code, result.error.message);
      }
      return result;
    });
  }

  registry.registerGroup("editor", {
    "buffer-changed": function () {
      var runtime = global.AlfaCodeEditorRuntime;
      if (!runtime ||
          typeof runtime.schedulePreview !== "function" ||
          typeof runtime.persist !== "function") {
        throw new Error("Editor runtime is not ready.");
      }

      runtime.schedulePreview();
      runtime.persist();
      return { scheduled: true, persisted: true };
    },
    "paste-html-document": function (context) {
      var runtime = global.AlfaCodeEditorRuntime;
      if (!runtime || typeof runtime.pasteHTMLDocument !== "function") {
        throw new Error("Editor paste runtime is not ready.");
      }
      if (!context || typeof context.text !== "string") {
        throw new TypeError("Pasted HTML text is required.");
      }
      return runtime.pasteHTMLDocument(
        context.text,
        context.selectionStart,
        context.selectionEnd
      );
    }
  });

  var htmlEditor = document.querySelector("#panel-html textarea");
  if (htmlEditor) {
    htmlEditor.addEventListener("paste", function (event) {
      var clipboard = event.clipboardData || global.clipboardData;
      if (!clipboard) return;

      var text = clipboard.getData("text/plain");
      var runtime = global.AlfaCodeEditorRuntime;
      if (!text || !runtime || !runtime.isFullDocument(text)) return;

      event.preventDefault();
      return runEditorAction("paste-html-document", {
        text: text,
        selectionStart: htmlEditor.selectionStart,
        selectionEnd: htmlEditor.selectionEnd
      });
    });
  }
})(window);
