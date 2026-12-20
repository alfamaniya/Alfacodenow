/* File actions: import, export, download, and file handling. */
(function (global) {
  "use strict";

  var registry = global.AlfaCodeActions;
  if (!registry) throw new Error("Action registry must load first.");

  registry.registerGroup("file", {
    "import-html": function (context) {
      var runtime = global.AlfaCodeEditorRuntime;
      if (!runtime || typeof runtime.readHtmlFile !== "function") {
        throw new Error("File import runtime is not ready.");
      }
      if (!context || !context.file) {
        throw new TypeError("An HTML file is required.");
      }
      return runtime.readHtmlFile(context.file);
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
  var importButton = document.getElementById("importBtn");
  var htmlEditor = document.querySelector("#panel-html textarea");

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
