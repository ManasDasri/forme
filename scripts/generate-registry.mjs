// Rewrites registry.json from src/catalog.ts. Run after adding or removing a component.
import { writeFileSync } from "node:fs";
import { catalog } from "../src/catalog.ts";

const items = catalog.map((c) => {
  const own = c.slug.endsWith("-shader")
    ? [`${c.slug}.tsx`, "shader-canvas.tsx", "shader-canvas.css"]
    : [c.slug, ...(c.uses ?? [])].flatMap((slug) => [`${slug}.tsx`, `${slug}.css`]);
  const files = own.map((name) => ({
    path: `src/registry/${name}`,
    type: name.endsWith(".css") ? "registry:file" : "registry:component",
    target: `@components/forme/${name}`,
  }));
  return {
    name: c.slug,
    type: "registry:component",
    title: c.name,
    description: c.description,
    files,
  };
});
writeFileSync(
  new URL("../registry.json", import.meta.url),
  JSON.stringify(
    { $schema: "https://ui.shadcn.com/schema/registry.json", name: "forme", homepage: "https://forme.vercel.app", items },
    null,
    2,
  ) + "\n",
);
console.log(`Wrote ${items.length} registry items.`);
