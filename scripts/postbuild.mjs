// Each build output carries its own module type so one package can serve both
// `import` and `require` without a second package.json at the root.
import { mkdir, writeFile } from "node:fs/promises";

for (const [dir, type] of [
  ["dist/esm", "module"],
  ["dist/cjs", "commonjs"],
]) {
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}/package.json`, `${JSON.stringify({ type }, null, 2)}\n`);
}
