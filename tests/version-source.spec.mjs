import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const source = await readFile(new URL("../src/version-source.ts", import.meta.url), "utf8");
const manifest = JSON.parse(await readFile(new URL("../module.json", import.meta.url), "utf8"));

test("template declares the version source extension and keeps storage keys separate", () => {
  assert.deepEqual(manifest.extensions, ["game.version-source"]);
  assert.match(source, /"version-source-v1"/);
  assert.match(source, /packageType === "gdk"/);
  assert.ok(source.includes('gameVersion.split(".").slice(0, 2).join(".") === "1.21"'), "filters to the 1.21 major version");
});
