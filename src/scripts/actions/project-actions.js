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
