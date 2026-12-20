/* ============ Editor DOM bridge ============ */
(function (global) {
  "use strict";

  var frame = document.getElementById("previewFrame");
  var taHtml = document.querySelector("#panel-html textarea");
  var taCss = document.querySelector("#panel-css textarea");
  var taJs = document.querySelector("#panel-js textarea");

  function showToast(msg, isError) {
    var container = document.getElementById("toastContainer");
    if (!container) return;

    while (container.children.length >= 4) {
      container.removeChild(container.firstChild);
    }

    var el = document.createElement("div");
    el.className = "toast" + (isError ? " toast--error" : "");
    el.setAttribute("role", isError ? "alert" : "status");
    el.textContent = String(msg);
    container.appendChild(el);

    var duration = isError
      ? 5000
      : Math.min(4500, Math.max(2600, String(msg).length * 32));
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transition = "opacity .25s";
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 250);
    }, duration);
  }

  if (!frame || !taHtml || !taCss || !taJs) {
    console.error("[Alfa-Code] Editor elements missing; aborting.");
    return;
  }

  global.AlfaCodeEditorDOM = Object.freeze({
    frame: frame,
    html: taHtml,
    css: taCss,
    js: taJs,
    showToast: showToast
  });
})(window);
