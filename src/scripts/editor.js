/* ============ Editor, Import, Paste & Live Preview ============ */
(function () {
  "use strict";

  var frame   = document.getElementById("previewFrame");
  var taHtml  = document.querySelector("#panel-html textarea");
  var taCss   = document.querySelector("#panel-css textarea");
  var taJs    = document.querySelector("#panel-js textarea");
  var importBtn  = document.getElementById("importBtn");
  var importFile = document.getElementById("importFile");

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

  /* ---------- Default demo content ---------- */
  var PREVIEW_COLOR_TOKENS = "";
  var DEFAULT_HTML = [
    '<div class="demo-card">',
    '  <h1>Hello, Alfa-Code!</h1>',
    '  <p>Edit the HTML, CSS, and JS tabs to see live changes.</p>',
    '  <button data-demo-btn>Click me</button>',
    '</div>'
  ].join('\n');

  var DEFAULT_CSS = [
    '.demo-card {',
    '  max-width: 420px;',
    '  margin: 0 auto;',
    '  padding: 24px;',
    '  background: var(--c-header-b);',
    '  border: 1px solid var(--c-turquoise);',
    '  border-radius: 12px;',
    '  color: var(--c-text);',
    '  font-family: system-ui, sans-serif;',
    '  box-shadow: var(--sh-glow-soft);',
    '}',
    '.demo-card h1 { color: var(--c-turquoise); margin: 0 0 12px; font-size: 20px; }',
    '.demo-card p  { color: var(--c-muted); margin: 0 0 16px; font-size: 14px; }',
    '[data-demo-btn] {',
    '  padding: 8px 20px;',
    '  background: var(--c-turquoise);',
    '  color: var(--c-textarea);',
    '  border: 0;',
    '  border-radius: 8px;',
    '  font-weight: 700;',
    '  cursor: pointer;',
    '  transition: transform .15s ease;',
    '}',
    '[data-demo-btn]:hover { transform: translateY(-1px); }'
  ].join('\n');

  var DEFAULT_JS = [
    "document.addEventListener('click', function (e) {",
    "  if (e.target.matches('[data-demo-btn]')) {",
    "    alert('Hello from Alfa-Code!');",
    "  }",
    "});"
  ].join('\n');

  /* ---------- Persistence ---------- */
  function load(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }
  function loadString(key, fallback) {
    var v = load(key, null);
    return typeof v === "string" ? v : fallback;
  }

  taHtml.value = loadString("alfa-code:html", DEFAULT_HTML);
  taCss.value  = loadString("alfa-code:css",  DEFAULT_CSS);
  taJs.value   = loadString("alfa-code:js",   DEFAULT_JS);

  var saveTimer = null;
  var storageWarningShown = false;

  function persistNow() {
    var htmlSaved = save("alfa-code:html", taHtml.value);
    var cssSaved = save("alfa-code:css", taCss.value);
    var jsSaved = save("alfa-code:js", taJs.value);
    var success = htmlSaved && cssSaved && jsSaved;

    if (!success && !storageWarningShown) {
      showToast(
        "Changes could not be saved in this browser. Copy or export your code before closing.",
        true
      );
      storageWarningShown = true;
      console.warn("[Alfa-Code] One or more editor buffers could not be saved.");
    } else if (success) {
      storageWarningShown = false;
    }
    return success;
  }

  function persist() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      persistNow();
      saveTimer = null;
    }, 400);
  }

  function flushPersist() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    return persistNow();
  }

  window.addEventListener("beforeunload", flushPersist);
  window.addEventListener("pagehide", flushPersist);

  /* ---------- HTML / CSS / JS splitting ---------- */
  var slotSequence = 0;
  function createSlotName(input, kind) {
    var name;
    do {
      slotSequence += 1;
      var randomPart = Math.random().toString(36).slice(2) || "0";
      var token = Date.now().toString(36) + "_" +
        slotSequence.toString(36) + "_" + randomPart;
      name = "__ALFACODE_" + kind + "_SLOT_" + token + "__";
    } while (input.indexOf(name) !== -1);
    return name;
  }

  function splitHTML(input) {
    if (!input) return { html: '', css: '', js: '' };

    var styles = [];
    var scripts = [];
    var cssSlotName = null;
    var jsSlotName = null;
    var parser = new DOMParser();
    var doc;

    try {
      doc = parser.parseFromString(input, 'text/html');
    } catch (e) {
      console.warn("[Alfa-Code] HTML parsing failed; keeping the original input.", e);
      return { html: input, css: '', js: '' };
    }

    function isWithinNoscript(node) {
      var parent = node.parentNode;
      while (parent && parent !== doc) {
        if (parent.nodeType === 1 &&
            parent.namespaceURI === "http://www.w3.org/1999/xhtml" &&
            String(parent.localName || "").toLowerCase() === "noscript") {
          return true;
        }
        parent = parent.parentNode;
      }
      return false;
    }

    // Keep fallback-only content intact; DOMParser may expose noscript descendants
    // as real elements because its HTML parsing context has scripting disabled.
    var styleNodes = Array.prototype.slice.call(doc.querySelectorAll('style')).filter(function (node) {
      return node.namespaceURI === "http://www.w3.org/1999/xhtml" &&
        !isWithinNoscript(node);
    });
    if (styleNodes.length === 1 && styleNodes[0].attributes.length === 0) {
      var styleNode = styleNodes[0];
      styles.push(styleNode.textContent || '');
      cssSlotName = createSlotName(input, "CSS");
      if (styleNode.parentNode) {
        styleNode.parentNode.replaceChild(doc.createComment(cssSlotName), styleNode);
      }
    }

    // A single bare inline classic script may move to JS, but its marker keeps its
    // original head/body position. Multiple, attributed, module, data, and external
    // scripts remain untouched to preserve type, execution order, and timing.
    var scriptNodes = Array.prototype.slice.call(doc.querySelectorAll('script')).filter(function (node) {
      return node.namespaceURI === "http://www.w3.org/1999/xhtml" &&
        !isWithinNoscript(node);
    });
    if (scriptNodes.length === 1) {
      var scriptNode = scriptNodes[0];
      if (scriptNode.attributes.length === 0 &&
          !scriptNode.src &&
          scriptNode.textContent &&
          scriptNode.textContent.trim()) {
        scripts.push(scriptNode.textContent);
        jsSlotName = createSlotName(input, "JS");
        if (scriptNode.parentNode) {
          scriptNode.parentNode.replaceChild(doc.createComment(jsSlotName), scriptNode);
        }
      }
    }

    var html;
    if (looksLikeFullDocument(input)) {
      var serialized = [];
      var serializer = new XMLSerializer();
      for (var i = 0; i < doc.childNodes.length; i++) {
        var node = doc.childNodes[i];
        if (node === doc.documentElement) {
          serialized.push(doc.documentElement.outerHTML);
        } else {
          serialized.push(serializer.serializeToString(node));
        }
      }
      html = serialized.join('');
    } else {
      var fragmentNodes = [];
      var serializer = new XMLSerializer();
      for (var j = 0; j < doc.childNodes.length; j++) {
        var fragmentNode = doc.childNodes[j];
        if (fragmentNode === doc.documentElement) {
          var headContent = doc.head ? doc.head.innerHTML : '';
          var bodyContent = doc.body ? doc.body.innerHTML : '';
          fragmentNodes.push(headContent + bodyContent);
        } else {
          fragmentNodes.push(serializer.serializeToString(fragmentNode));
        }
      }
      html = fragmentNodes.join('');
    }

    return {
      html: html,
      css: styles.map(function (styleText) { return styleText.trim(); }).join('\n\n'),
      js: scripts.map(function (scriptText) { return scriptText.trim(); }).join('\n\n')
    };
  }

  function looksLikeFullDocument(text) {
    return /<!doctype\s+html/i.test(text) || /<html[\s>]/i.test(text);
  }

  /* ---------- Render preview (BUG FIXED HERE) ---------- */
  /*
   * روش قبلی با Regex تلاش می‌کرد <style> را در <head> تزریق کند، اما اگر
   * سند HTML دارای DOCTYPE بود و تگ <html> یا <head> نداشت (مثل
   * <!DOCTYPE html><body>...</body>)، هیچ تطابقی پیدا نمی‌شد و CSS از دست
   * می‌رفت. راه‌حل: با DOMParser سند را نرمال می‌کنیم و سپس style/script را
   * در جای درست به درخت DOM اضافه می‌کنیم.
   */
  function buildDocument() {
    var html = taHtml.value || '';
    var css  = taCss.value  || '';
    var js   = taJs.value   || '';

    var safeCss = css.replace(/<\/style/gi, '<\\/style');
    var safeJs  = js.replace(/<\/script/gi, '<\\/script');

    var parser = new DOMParser();
    var doc = parser.parseFromString(html, 'text/html');

    if (!doc.querySelector('meta[charset]')) {
      var metaCharset = doc.createElement('meta');
      metaCharset.setAttribute('charset', 'utf-8');
      doc.head.insertBefore(metaCharset, doc.head.firstChild);
    }
    if (!doc.querySelector('meta[name="viewport"]')) {
      var metaViewport = doc.createElement('meta');
      metaViewport.setAttribute('name', 'viewport');
      metaViewport.setAttribute('content', 'width=device-width,initial-scale=1');
      doc.head.appendChild(metaViewport);
    }

    function findCommentSlots(kind) {
      var markerPattern = kind === "CSS"
        ? /^__ALFACODE_CSS_SLOT_[a-z0-9]+_[a-z0-9]+_[a-z0-9]+__$/i
        : /^__ALFACODE_JS_SLOT_[a-z0-9]+_[a-z0-9]+_[a-z0-9]+__$/i;
      var walker = doc.createTreeWalker(doc, 128);
      var matches = [];
      var node;
      while ((node = walker.nextNode())) {
        if (markerPattern.test(node.data)) matches.push(node);
      }
      return matches;
    }

    var tokenStyle = doc.createElement('style');
    tokenStyle.setAttribute('data-alfa-color-tokens', '');
    tokenStyle.textContent = PREVIEW_COLOR_TOKENS;
    doc.head.appendChild(tokenStyle);

    var cssStyle = doc.createElement('style');
    cssStyle.textContent = safeCss;
    var cssSlots = findCommentSlots("CSS");
    if (cssSlots.length) {
      var cssSlot = cssSlots[0];
      if (cssSlot.parentNode) {
        if (css.trim()) cssSlot.parentNode.replaceChild(cssStyle, cssSlot);
        else cssSlot.parentNode.removeChild(cssSlot);
      }
      for (var c = 1; c < cssSlots.length; c++) {
        if (cssSlots[c].parentNode) cssSlots[c].parentNode.removeChild(cssSlots[c]);
      }
    } else if (css.trim()) {
      doc.head.appendChild(cssStyle);
    }

    var previewScript = doc.createElement('script');
    previewScript.textContent =
      "(function(){function textOf(v){try{if(typeof v==='string')return v;if(v&&v.stack)return v.stack;var j=JSON.stringify(v);return j===undefined?String(v):j;}catch(_){return String(v);}}" +
      "['log','info','warn','error'].forEach(function(level){var original=console[level];console[level]=function(){var message=Array.prototype.map.call(arguments,textOf).join(' ').slice(0,1000);try{parent.postMessage({__alfaPreview:1,kind:'console',level:level,message:message},'*');}catch(_){}if(original)original.apply(console,arguments);};});})();" +
      "window.addEventListener('error',function(e){try{parent.postMessage({__alfaPreview:1,kind:'error',message:String(e.message||'Script error').slice(0,400)},'*');}catch(_){}});" +
      "window.addEventListener('unhandledrejection',function(e){var r=e.reason;var m=r&&r.message?r.message:r;try{parent.postMessage({__alfaPreview:1,kind:'error',message:String(m||'Unhandled promise rejection').slice(0,400)},'*');}catch(_){}});";
    doc.head.insertBefore(previewScript, doc.head.firstChild);

    var userScript = doc.createElement('script');
    userScript.textContent = safeJs;
    var jsSlots = findCommentSlots("JS");
    if (jsSlots.length) {
      var jsSlot = jsSlots[0];
      if (jsSlot.parentNode) {
        if (js.trim()) jsSlot.parentNode.replaceChild(userScript, jsSlot);
        else jsSlot.parentNode.removeChild(jsSlot);
      }
      for (var s = 1; s < jsSlots.length; s++) {
        if (jsSlots[s].parentNode) jsSlots[s].parentNode.removeChild(jsSlots[s]);
      }
    } else if (js.trim()) {
      doc.body.appendChild(userScript);
    }

    return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  }

  window.addEventListener("message", function (event) {
    if (event.source !== frame.contentWindow) return;
    var data = event.data;
    if (!data || data.__alfaPreview !== 1) return;

    if (data.kind === "console") {
      var level = ["log", "info", "warn", "error"].indexOf(data.level) !== -1
        ? data.level
        : "log";
      console[level]("[Alfa-Code Preview]", String(data.message || "").slice(0, 1000));
      return;
    }

    if (data.kind === "error") {
      showToast("Preview error: " + String(data.message || "Script execution failed").slice(0, 300), true);
    }
  });

  var timer = null;
  var lastRenderedDocument = null;
  var renderErrorShown = false;
  function render() {
    try {
      var output = buildDocument();
      if (output !== lastRenderedDocument) {
        frame.srcdoc = output;
        lastRenderedDocument = output;
      }
      renderErrorShown = false;
    } catch (err) {
      console.error("[Alfa-Code] Preview build failed:", err);
      if (!renderErrorShown) {
        showToast("Preview could not be updated. Check the HTML, CSS, and JavaScript input.", true);
        renderErrorShown = true;
      }
    }
  }
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(render, 250);
  }

  [taHtml, taCss, taJs].forEach(function (ta) {
    ta.addEventListener("input", function () { schedule(); persist(); });
  });

  /* ---------- Import: apply a full HTML file's content ---------- */
  function applyImportedFile(text, fileName) {
    var parts = splitHTML(text);

    taHtml.value = parts.html || '';
    taCss.value  = parts.css  || '';
    taJs.value   = parts.js   || '';
    persist();
    render();

    var htmlTab = document.getElementById("tab-html");
    if (htmlTab) htmlTab.click();

    var summary = "Imported" + (fileName ? " " + fileName : "") + " — ";
    var parts_list = [];
    if (parts.css)  parts_list.push("CSS: " + parts.css.length + " chars");
    if (parts.js)   parts_list.push("JS: " + parts.js.length + " chars");
    parts_list.push("HTML: " + parts.html.length + " chars");
    if (/<(?:style|script)\b/i.test(parts.html)) {
      parts_list.push("attributed or multiple Style/Script elements kept in HTML");
    }
    showToast(summary + parts_list.join(" · "));
  }

  var MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024;

  function readHtmlFile(file) {
    if (!file) return;

    var isHtml = /\.html?$/i.test(file.name || "") ||
      file.type === "text/html" ||
      file.type === "application/xhtml+xml";
    if (!isHtml) {
      showToast("Please import an HTML file (.html or .htm).", true);
      return;
    }

    if (file.size > MAX_IMPORT_FILE_BYTES) {
      showToast("The HTML file is larger than the 10 MB import limit.", true);
      return;
    }

    var reader = new FileReader();
    reader.onload = function () {
      try {
        applyImportedFile(String(reader.result || ""), file.name);
      } catch (err) {
        console.error("[Alfa-Code] Import failed:", err);
        showToast("Import failed: " + (err && err.message ? err.message : "unknown error"), true);
      }
    };
    reader.onerror = function () {
      console.error("[Alfa-Code] FileReader error:", reader.error);
      showToast("Could not read the HTML file.", true);
    };
    reader.onabort = function () {
      showToast("HTML file reading was cancelled.", true);
    };

    try {
      reader.readAsText(file);
    } catch (err) {
      console.error("[Alfa-Code] FileReader could not start:", err);
      showToast("Could not open the HTML file.", true);
    }
  }

  if (importFile) {
    importFile.addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (file) readHtmlFile(file);
      e.target.value = "";
    });
  }

  if (importBtn && importFile) {
    importBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        importBtn.click();
      }
    });
  }

  /* ---------- Paste: auto-split full HTML ---------- */
  function appendExtractedBlock(target, incoming) {
    var block = String(incoming || "").trim();
    if (!block) return false;

    var current = target.value || "";
    var normalizedCurrent = current.replace(/\r\n/g, "\n").trim();
    var normalizedBlock = block.replace(/\r\n/g, "\n");
    var paddedCurrent = "\n\n" + normalizedCurrent + "\n\n";
    if (paddedCurrent.indexOf("\n\n" + normalizedBlock + "\n\n") !== -1) {
      return false;
    }

    target.value = current
      ? current.replace(/\s+$/, "") + "\n\n" + block
      : block;
    return true;
  }

  taHtml.addEventListener("paste", function (e) {
    var cd = e.clipboardData || window.clipboardData;
    if (!cd) return;
    var text = cd.getData("text/plain");
    if (!text || !looksLikeFullDocument(text)) return;

    e.preventDefault();

    var parts;
    try {
      parts = splitHTML(text);
    } catch (err) {
      console.error("[Alfa-Code] Paste parsing failed:", err);
      showToast("Could not process the pasted HTML document.", true);
      return;
    }

    var start = taHtml.selectionStart;
    var end = taHtml.selectionEnd;
    var before = taHtml.value.substring(0, start);
    var after = taHtml.value.substring(end);
    var inserted = parts.html;
    taHtml.value = before + inserted + after;
    var newPos = before.length + inserted.length;
    taHtml.selectionStart = taHtml.selectionEnd = newPos;

    var cssAdded = appendExtractedBlock(taCss, parts.css);
    var jsAdded = appendExtractedBlock(taJs, parts.js);

    persist();
    render();
    var message = "Pasted HTML split";
    if (/<(?:style|script)\b/i.test(parts.html)) {
      message += " — attributed or multiple Style/Script elements kept in HTML";
    } else if ((parts.css || parts.js) && !cssAdded && !jsAdded) {
      message += " — duplicate CSS/JS blocks were not added again";
    }
    showToast(message);
  });

  /* ---------- Drag & drop HTML files anywhere in the app ---------- */
  taHtml.addEventListener("dragover", function (e) {
    if (e.dataTransfer && e.dataTransfer.types &&
        Array.prototype.indexOf.call(e.dataTransfer.types, "Files") !== -1) {
      e.preventDefault();
      taHtml.classList.add("is-dragover");
    }
  });
  ["dragleave", "dragend"].forEach(function (evt) {
    taHtml.addEventListener(evt, function () {
      taHtml.classList.remove("is-dragover");
    });
  });

  document.addEventListener("dragover", function (e) {
    if (e.dataTransfer && e.dataTransfer.types &&
        Array.prototype.indexOf.call(e.dataTransfer.types, "Files") !== -1) {
      e.preventDefault();
      if (e.dataTransfer.dropEffect !== undefined) e.dataTransfer.dropEffect = "copy";
    }
  });

  document.addEventListener("drop", function (e) {
    var files = e.dataTransfer && e.dataTransfer.files;
    if (!files || !files.length) return;
    e.preventDefault();
    taHtml.classList.remove("is-dragover");
    readHtmlFile(files[0]);
  });

  /* ---------- Initial render ---------- */
  render();
})();
