#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, watch } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = p => readFileSync(resolve(root, p), "utf8");
const write = (p, value) => { const f=resolve(root,p); mkdirSync(dirname(f),{recursive:true}); writeFileSync(f,value,"utf8"); };

function getBuildMetadata() {
  const packageInfo = JSON.parse(read("package.json"));
  if (!packageInfo.version) throw Error("package.json must define the application version.");
  const buildNumber = /^\d+$/.test(process.env.GITHUB_RUN_NUMBER || "") ? process.env.GITHUB_RUN_NUMBER : "local";
  const updatedAt = new Date().toISOString();
  const displayTime = updatedAt.slice(0, 16).replace("T", " ") + " UTC";
  return {
    version: packageInfo.version + "+" + buildNumber,
    buildNumber,
    updatedAt,
    display: "v" + packageInfo.version + " · build " + buildNumber + " · " + displayTime
  };
}

function addAssetVersion(source, attribute, assetPath, content) {
  const reference = attribute + "=\"" + assetPath + "\"";
  const matches = source.split(reference).length - 1;
  if (matches !== 1) throw Error("Expected one " + attribute + " reference for " + assetPath + ", found " + matches);
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 12);
  return source.replace(reference, attribute + "=\"" + assetPath + "?v=" + hash + "\"");
}
const components = [{"name":"header","path":"src/header/index.html","style":"<style data-component-styles=\"header\">","root":"<header class=\"header\" data-component-root=\"header\">","close":"</header>","comp":"<input type=\"file\" id=\"importFile\" class=\"visually-hidden\" accept=\".html,.htm,text/html\" data-component-companion=\"header\" />","start":"<!-- ==================== 1. HEADER: START ==================== -->","end":"<!-- ==================== 1. HEADER: END ==================== -->"},{"name":"left-menu","path":"src/left-menu/index.html","style":"<style data-component-styles=\"left-menu\">","root":"<aside class=\"sidebar sidebar--left\"","close":"</aside>","comp":"<div class=\"sidebar-resizer sidebar-resizer--left\" id=\"leftResizer\" role=\"separator\" aria-orientation=\"vertical\" aria-label=\"Resize left sidebar\" tabindex=\"0\" title=\"Drag to resize · Double-click to reset\"></div>","start":"<!-- ==================== 2. LEFT MENU: START ==================== -->","end":"<!-- ==================== 2. LEFT MENU: END ==================== -->"},{"name":"right-menu","path":"src/right-menu/index.html","style":"<style data-component-styles=\"right-menu\">","root":"<aside class=\"sidebar sidebar--right\" data-component-root=\"right-menu\"","close":"</aside>","comp":"<div class=\"sidebar-resizer sidebar-resizer--right\" id=\"rightResizer\" data-component-companion=\"right-menu\" role=\"separator\" aria-orientation=\"vertical\" aria-label=\"Resize right sidebar\" tabindex=\"0\" title=\"Drag to resize · Double-click to reset\"></div>","start":"<!-- ==================== 3. RIGHT MENU: START ==================== -->","end":"<!-- ==================== 3. RIGHT MENU: END ==================== -->"},{"name":"code-preview","path":"src/code-preview/index.html","style":"<style data-component-styles=\"code-preview\">","root":"<section class=\"pane right\" data-component-root=\"code-preview\">","close":"</section>","comp":null,"start":"      <!-- ==================== 5. CODE PREVIEW: START ==================== -->","end":"      <!-- ==================== 5. CODE PREVIEW: END ==================== -->"},{"name":"editor","path":"src/editor/index.html","style":"<style data-component-styles=\"editor\">","root":"<section class=\"pane left\" data-component-root=\"editor\">","close":"</section>","comp":null,"start":"<!-- ==================== 4. CODE EDITOR: START ==================== -->","end":"<!-- ==================== 4. CODE EDITOR: END ==================== -->"},{"name":"settings","path":"src/settings/index.html","style":"<style data-component-styles=\"settings\">","root":"<section class=\"settings-view\" id=\"settingsView\"","close":"</section>","comp":null,"start":"<!-- ==================== 7. SETTINGS PAGE: START ==================== -->","end":"<!-- ==================== 7. SETTINGS PAGE: END ==================== -->"},{"name":"tools","path":"src/tools/index.html","style":"<style data-component-styles=\"tools\">","root":"<section class=\"tools-view\" id=\"toolsView\"","close":"</section>","comp":null,"start":"<!-- ==================== 8. TOOLS PAGE: START ==================== -->","end":"<!-- ==================== 8. TOOLS PAGE: END ==================== -->"},{"name":"footer","path":"src/footer/index.html","style":"<style data-component-styles=\"footer\">","root":"<footer class=\"footer\" data-component-root=\"footer\">","close":"</footer>","comp":null,"start":"<!-- ==================== 6. FOOTER: START ==================== -->","end":"<!-- ==================== 6. FOOTER: END ==================== -->"}];
function replaceMarked(s,a,b,v,label){const x=s.indexOf(a),y=s.indexOf(b,x+a.length);if(x<0||y<x||s.indexOf(a,x+a.length)>=0)throw Error("Invalid markers: "+label);return s.slice(0,x+a.length)+"\n"+v+"\n"+s.slice(y);}
function validateCentralizedColors() {
  const sourceFiles = [
    "src/styles/app.css",
    "src/app-shell.html",
    ...components.map(component => component.path),
    "src/scripts/actions/index.js",
    "src/scripts/actions/ui-actions.js",
    "src/scripts/actions/editor-actions.js",
    "src/scripts/actions/file-actions.js",
    "src/scripts/actions/project-actions.js",
    "src/scripts/actions/settings-actions.js",
    "src/scripts/ui-interactions.js",
    "src/scripts/editor.js",
  ];
  const hardcodedColor = /#(?:[0-9a-f]{3,8})\b|\b(?:rgba?|hsla?)\s*\(/i;
  for (const path of sourceFiles) {
    if (hardcodedColor.test(read(path))) {
      throw Error("Hardcoded UI color found in " + path + ". Add or reuse a token in src/styles/tokens/colors.css.");
    }
  }
}

function build(){
const buildMeta = getBuildMetadata();
validateCentralizedColors();
execFileSync(resolve(root, "node_modules/esbuild/bin/esbuild"), ["src/editors/codemirror/index.js", "--bundle", "--format=iife", "--global-name=AlfaCodeCodeMirror", "--outfile=assets/codemirror.js"], { cwd: root, stdio: "pipe" });
const codeMirrorJs = read("assets/codemirror.js");
const codeMirrorCss = read("src/editors/codemirror/styles.css");
const colorsCss = read("src/styles/tokens/colors.css");
let html=read("src/app-shell.html"), css=colorsCss+"\n"+read("src/styles/app.css");
const actionScripts = [
  "src/scripts/actions/index.js",
  "src/scripts/actions/ui-actions.js",
  "src/scripts/actions/project-actions.js",
  "src/scripts/actions/settings-actions.js",
];
const js=[
  ...actionScripts,
  "src/scripts/ui-interactions.js",
  "src/scripts/editor.js",
  "src/scripts/actions/editor-actions.js",
  "src/scripts/actions/file-actions.js",
  "src/editors/editor-manager.js",
].map(read).join("\n\n").replace(
  'var PREVIEW_COLOR_TOKENS = "";',
  "var PREVIEW_COLOR_TOKENS = "+JSON.stringify(colorsCss)+";"
);
if (!js.includes("var PREVIEW_COLOR_TOKENS = "+JSON.stringify(colorsCss)+";")) {
  throw Error("Central color tokens were not injected into the live preview.");
}
for(const c of components){
 const src=read(c.path),a=src.indexOf(c.style),b=src.indexOf("</style>",a),x=src.indexOf(c.root),y=src.indexOf(c.close,x);
 if(a<0||b<0||x<0||y<0)throw Error("Incomplete component: "+c.name);
 const componentCss=src.slice(a+c.style.length,b).trim();
 let markup=src.slice(x,y+c.close.length).replace(' data-component-root="'+c.name+'"',"");
 if (c.name === "header") {
 }
 if (c.name === "footer") {
   const placeholderCount = markup.split("__APP_BUILD_INFO__").length - 1;
   if (placeholderCount !== 1) throw Error("Footer must contain exactly one build info placeholder.");
   markup = markup.replace("__APP_BUILD_INFO__", buildMeta.display);
 }
 if(c.comp){const p=src.indexOf(c.comp,y);if(p<0)throw Error("Missing companion: "+c.name);markup+="\n  "+c.comp.replace(' data-component-companion="'+c.name+'"',"");}
 css=replaceMarked(css,"/* COMPONENT: "+c.name.toUpperCase()+": START */","/* COMPONENT: "+c.name.toUpperCase()+": END */",componentCss,c.name+" CSS");
 html=replaceMarked(html,c.start,c.end,markup,c.name+" HTML");
}
const buildMetaTags = '<meta name="application-version" content="' + buildMeta.version + '" />\n' +
  '<meta name="application-build" content="' + buildMeta.buildNumber + '" />\n' +
  '<meta name="application-updated-at" content="' + buildMeta.updatedAt + '" />';
const closingHeadTag = "</head>";
if (html.split(closingHeadTag).length !== 2) throw Error("Expected one closing head tag.");
html = html.replace(closingHeadTag, buildMetaTags + "\n" + closingHeadTag);
if (!html.includes('id="appBuildInfo"') || !html.includes(buildMeta.display)) throw Error("Build information was not added to the footer.");
if((html.match(/<header\b/g)||[]).length!==1||(html.match(/<footer\b/g)||[]).length!==1||(html.match(/<textarea\b/g)||[]).length!==3||(html.match(/data-tab=/g)||[]).length!==3||(html.match(/id="previewFrame"/g)||[]).length!==1||(html.match(/id="settingsView"/g)||[]).length!==1||(html.match(/id="toolsView"/g)||[]).length!==1)throw Error("Generated HTML validation failed.");
const appCssOutput = css + "\n";
const codeMirrorCssOutput = codeMirrorCss + "\n";
const appJsOutput = js + "\n";
const codeMirrorJsOutput = codeMirrorJs + "\n";
html = addAssetVersion(html, "href", "assets/app.css", appCssOutput);
html = addAssetVersion(html, "href", "assets/codemirror.css", codeMirrorCssOutput);
html = addAssetVersion(html, "src", "assets/codemirror.js", codeMirrorJsOutput);
html = addAssetVersion(html, "src", "assets/app.js", appJsOutput);

let standalone = html;
standalone = standalone.replace(/<link\b(?=[^>]*href=["']assets\/app\.css(?:\?[^"']*)?["'])[^>]*>/i, "");
standalone = standalone.replace(/<link\b(?=[^>]*href=["']assets\/codemirror\.css(?:\?[^"']*)?["'])[^>]*>/i, "");
standalone = standalone.replace("</head>", "<style>\n" + css + "\n" + codeMirrorCss + "\n</style>\n</head>");
let codeMirrorScriptCount = 0;
let appScriptCount = 0;
standalone = standalone.replace(/<script\b(?=[^>]*src=["']assets\/codemirror\.js(?:\?[^"']*)?["'])[^>]*><\/script>/gi, () => {
  codeMirrorScriptCount++;
  return "<script>\n" + codeMirrorJs + "\n</script>";
});
standalone = standalone.replace(/<script\b(?=[^>]*src=["']assets\/app\.js(?:\?[^"']*)?["'])[^>]*><\/script>/gi, () => {
  appScriptCount++;
  return "<script>\n" + js + "\n</script>";
});
// Check the inlining operations themselves, not text inside bundled JavaScript.
if (codeMirrorScriptCount !== 1 || appScriptCount !== 1) {
  throw Error("Standalone script inlining failed: CodeMirror=" + codeMirrorScriptCount + ", app=" + appScriptCount);
}
if (/<link\b(?=[^>]*href=["']assets\/(?:app|codemirror)\.css(?:\?[^"']*)?["'])[^>]*>/i.test(standalone)) {
  throw Error("Standalone build has external stylesheet dependencies.");
}
if (/<script\b(?=[^>]*src=["']assets\/(?:app|codemirror)\.js(?:\?[^"']*)?["'])[^>]*><\/script>/i.test(standalone)) {
  throw Error("Standalone build has external JavaScript dependencies.");
}
write("index.html",html); write("assets/app.css",appCssOutput); write("assets/codemirror.css",codeMirrorCssOutput); write("assets/codemirror.js",codeMirrorJsOutput); write("assets/app.js",appJsOutput); write("dist/Alfa-Code-standalone.html",standalone);
process.stdout.write("Built modular web output and offline standalone HTML.\n");
}

const watchMode = !process.argv.includes("--once");
build();

if (watchMode) {
  const sourceDirectories = [
    "src",
    "src/header",
    "src/footer",
    "src/left-menu",
    "src/right-menu",
    "src/editor",
    "src/editors",
    "src/editors/codemirror",
    "src/code-preview",
    "src/settings",
    "src/tools",
    "src/styles",
    "src/styles/tokens",
    "src/scripts",
    "src/scripts/actions",
  ];
  let rebuildTimer;
  let isBuilding = false;
  let rebuildPending = false;

  const rebuild = () => {
    if (isBuilding) {
      rebuildPending = true;
      return;
    }
    isBuilding = true;
    try {
      build();
    } catch (error) {
      process.stderr.write("Build failed: " + error.message + "\n");
    } finally {
      isBuilding = false;
      if (rebuildPending) {
        rebuildPending = false;
        rebuild();
      }
    }
  };

  for (const directory of sourceDirectories) {
    watch(resolve(root, directory), { persistent: true }, (eventType, filename) => {
      if (!filename || filename.toString().startsWith(".")) return;
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(rebuild, 150);
    });
  }

  process.stdout.write("Watching source files. Press Ctrl+C to stop.\n");
}

