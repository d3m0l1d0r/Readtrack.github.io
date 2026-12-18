import fs from "node:fs/promises";
import { build, transform } from "esbuild";
// Parse the embedded application too, so template syntax errors fail the build.
const dashboard = await fs.readFile("src/readtrack.html","utf8");
for (const match of dashboard.matchAll(/<script>([\s\S]*?)<\/script>/g)) await transform(match[1], {loader:"js"});
const assets = {};
for (const dir of ["cmaps", "standard_fonts"]) {
  const base = "node_modules/pdfjs-dist/" + dir + "/";
  for (const name of await fs.readdir(base))
    if (/\.(bcmap|ttf|pfb)$/.test(name))
      assets[name] = (await fs.readFile(base + name)).toString("base64");
}
await fs.writeFile("src/assets.json", JSON.stringify(assets));
const names={share:"share-2",copy:"copy",download:"download",scale:"scale",brain:"brain",compass:"compass",landmark:"landmark",flask:"flask-conical",heart:"heart-pulse",leaf:"leaf",code:"code-xml",sigma:"sigma",briefcase:"briefcase-business",coins:"coins",megaphone:"megaphone",graduation:"graduation-cap",feather:"feather",palette:"palette",flower:"flower-2",sparkles:"sparkles",person:"contact-round",globe:"globe",languages:"languages",ruler:"ruler",music:"music-2",activity:"activity",chef:"chef-hat",sprout:"sprout","bookmark-cover":"bookmark",layers:"layers","library-cover":"library-big",notebook:"notebook-pen",up:"chevron-up",down:"chevron-down",write:"type",outline:"list-tree",savePdf:"save",exit:"minimize-2",sun:"sun",moon:"moon",search:"search",bubble:"message-square-text",trash:"trash-2",eye:"eye",book:"book-open",folder:"folder-open",file:"file-text",left:"chevron-left",right:"chevron-right",minus:"minus",plus:"plus",panel:"panel-right",marker:"highlighter",close:"x",disk:"hard-drive",check:"check",note:"bookmark",reader:"book-open",dash:"layout-dashboard",lib:"library",read:"timer",goals:"flag",stats:"chart-column",hist:"calendar-days",set:"settings",more:"ellipsis"};
const icons={};
for(const [key,name] of Object.entries(names)){
 const svg=await fs.readFile("node_modules/lucide-static/icons/"+name+".svg","utf8");
 icons[key]=svg.slice(svg.indexOf("<svg")).replace("<svg",'<svg aria-hidden="true"');
}
const js = (
  await build({
    define:{APP_ICONS:JSON.stringify(icons)},
    entryPoints: ["src/boot.ts"],
    bundle: true,
    format: "iife",
    minify: true,
    write: false,
    loader: { ".pdf": "base64" },
    logLevel: "silent",
  })
).outputFiles[0].text;
const tokens = await fs.readFile("src/design.css","utf8");
const components = await fs.readFile("src/style.css","utf8");
const reader = components.split("/* Dashboard components */")[0];
const shared = components.split("/* Shared components */")[1];
const css = [tokens,reader,shared,await fs.readFile("assets/workspace.css","utf8"),await fs.readFile("src/reading-space.css","utf8")].join("\n");
let html = await fs.readFile("src/template.html", "utf8");
const theme = await fs.readFile("src/theme.js","utf8");
html = html
  .replace('<script src="src/theme.js"></script>',()=>"<script>"+theme+"</script>")
  .replace("/*STYLE*/", () => css)
  .replace("/*APP*/", () => js.replace(/<\/script/gi, "<\\/script"));

html = html.replace('<meta name="robots" content="noindex,follow">','');
await fs.writeFile("leitura.html", html);
// The root is the application itself; no separate landing page or redirect.
await fs.writeFile("index.html", html);
// Keep the deployed OCR worker, engine and language model in lockfile parity.
for(const [source,target] of [
 ["tesseract.js/dist/worker.min.js","worker.min.js"],
 ["tesseract.js-core/tesseract-core-lstm.wasm.js","tesseract-core-lstm.wasm.js"],
 ["@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz","por.traineddata.gz"]
]) await fs.copyFile("node_modules/"+source,target);

const publicWorkspace=(await build({entryPoints:["src/workspace-public.js"],bundle:true,format:"iife",minify:true,write:false,logLevel:"silent"})).outputFiles[0].text;
await fs.writeFile("assets/workspace-public.js",publicWorkspace);
