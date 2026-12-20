/* Editor actions: code-buffer and editor-operation behavior. */
(function (global) {
  "use strict";

  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load first.");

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
    }
  });
})(window);
