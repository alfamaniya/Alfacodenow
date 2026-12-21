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
