#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mainPath = resolve(root, "index.html");
let output = readFileSync(mainPath, "utf8");

const components = [
  { name:"header", path:"src/header/index.html", styleOpen:'<style data-component-styles="header">', rootOpen:'<header class="header" data-component-root="header">', closeTag:"</header>", companion:'<input type="file" id="importFile" class="visually-hidden" accept=".html,.htm,text/html" data-component-companion="header" />', start:"<!-- ==================== 1. HEADER: START ==================== -->", end:"<!-- ==================== 1. HEADER: END ==================== -->" },
  { name:"left-menu", path:"src/left-menu/index.html", styleOpen:'<style data-component-styles="left-menu">', rootOpen:'<aside class="sidebar sidebar--left"', closeTag:"</aside>", companion:'<div class="sidebar-resizer sidebar-resizer--left" id="leftResizer" role="separator" aria-orientation="vertical" aria-label="Resize left sidebar" tabindex="0" title="Drag to resize · Double-click to reset"></div>', start:"<!-- ==================== 2. LEFT MENU: START ==================== -->", end:"<!-- ==================== 2. LEFT MENU: END ==================== -->" },
  { name:"right-menu", path:"src/right-menu/index.html", styleOpen:'<style data-component-styles="right-menu">', rootOpen:'<aside class="sidebar sidebar--right" data-component-root="right-menu"', closeTag:"</aside>", companion:'<div class="sidebar-resizer sidebar-resizer--right" id="rightResizer" data-component-companion="right-menu" role="separator" aria-orientation="vertical" aria-label="Resize right sidebar" tabindex="0" title="Drag to resize · Double-click to reset"></div>', start:"<!-- ==================== 3. RIGHT MENU: START ==================== -->", end:"<!-- ==================== 3. RIGHT MENU: END ==================== -->" },
  { name:"code-preview", path:"src/code-preview/index.html", styleOpen:'<style data-component-styles="code-preview">', rootOpen:'<section class="pane right" data-component-root="code-preview">', closeTag:"</section>", start:"      <!-- ==================== 5. CODE PREVIEW: START ==================== -->", end:"      <!-- ==================== 5. CODE PREVIEW: END ==================== -->" },
  { name:"editor", path:"src/editor/index.html", styleOpen:'<style data-component-styles="editor">', rootOpen:'<section class="pane left" data-component-root="editor">', closeTag:"</section>", start:"<!-- ==================== 4. CODE EDITOR: START ==================== -->", end:"<!-- ==================== 4. CODE EDITOR: END ==================== -->" },
  { name:"footer", path:"src/footer/index.html", styleOpen:'<style data-component-styles="footer">', rootOpen:'<footer class="footer" data-component-root="footer">', closeTag:"</footer>", start:"<!-- ==================== 6. FOOTER: START ==================== -->", end:"<!-- ==================== 6. FOOTER: END ==================== -->" }
];

for (const c of components) {
  const source = readFileSync(resolve(root,c.path),"utf8");
  const styleAt = source.indexOf(c.styleOpen);
  const styleEnd = styleAt < 0 ? -1 : source.indexOf("</style>",styleAt);
  const rootAt = source.indexOf(c.rootOpen);
  const rootEnd = rootAt < 0 ? -1 : source.indexOf(c.closeTag,rootAt);
  if(styleAt<0||styleEnd<0||rootAt<0||rootEnd<0) throw new Error("Incomplete component source: "+c.name);
  const css = source.slice(styleAt+c.styleOpen.length,styleEnd).trim();
  let markup = source.slice(rootAt,rootEnd+c.closeTag.length).replace(' data-component-root="'+c.name+'"',"");
  if(c.companion){
    const companionAt=source.indexOf(c.companion,rootEnd);
    if(companionAt<0) throw new Error("Missing component companion: "+c.name);
    markup += "\n  "+c.companion.replace(' data-component-companion="'+c.name+'"',"");
  }
  const cssStart="/* COMPONENT: "+c.name.toUpperCase()+": START */";
  const cssEnd="/* COMPONENT: "+c.name.toUpperCase()+": END */";
  const cssBlock=cssStart+"\n"+css+"\n"+cssEnd;
  const oldStart=output.indexOf(cssStart),oldEnd=output.indexOf(cssEnd);
  if(oldStart>=0&&oldEnd>oldStart) output=output.slice(0,oldStart)+cssBlock+output.slice(oldEnd+cssEnd.length);
  else {
    const styleClose=output.lastIndexOf("</style>");
    if(styleClose<0) throw new Error("Main stylesheet missing.");
    output=output.slice(0,styleClose)+"\n\n  "+cssBlock+"\n"+output.slice(styleClose);
  }
  const startAt=output.indexOf(c.start),endAt=output.indexOf(c.end);
  if(startAt<0||endAt<startAt) throw new Error("Component markers missing: "+c.name);
  output=output.slice(0,startAt+c.start.length)+"\n  "+markup+"\n  "+output.slice(endAt);
}
for(const tag of ["header","footer"]) if(output.split("<"+tag).length-1!==1) throw new Error("Expected one "+tag+" element.");
writeFileSync(mainPath,output,"utf8");
process.stdout.write("Built index.html from component sources.\n");
