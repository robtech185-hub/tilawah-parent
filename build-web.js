// ينسخ ملفات الويب فقط إلى www (حتى لا يُنسخ android و node_modules داخل التطبيق)
const fs = require("fs"), path = require("path");
const skip = ["package.json", "package-lock.json", "capacitor.config.json", "build-web.js"];
const keep = f => /\.(html|css|js|json|webmanifest)$/.test(f) && !skip.includes(f);
fs.rmSync("www", { recursive: true, force: true }); fs.mkdirSync("www/assets", { recursive: true });
fs.readdirSync(".").filter(f => fs.statSync(f).isFile() && keep(f)).forEach(f => fs.copyFileSync(f, path.join("www", f)));
fs.readdirSync("assets").forEach(f => fs.copyFileSync(path.join("assets", f), path.join("www/assets", f)));
console.log("www ready:", fs.readdirSync("www").length, "files");
