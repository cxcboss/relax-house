import { cp, mkdir } from "node:fs/promises";
await mkdir("dist", { recursive: true });
for (const entry of ["index.html", "style.css", "src"])
  await cp(entry, "dist/" + entry, { recursive: true });
console.log("Static game ready in dist/");
