import { cp, mkdir } from "node:fs/promises";
await mkdir("dist", { recursive: true });
for (const entry of ["index.html", "style.css", "workshop", "assets"])
  await cp(entry, "dist/" + entry, { recursive: true });
console.log("Workshop ready in dist/");
