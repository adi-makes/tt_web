// Run against the local development server. See README.md for prerequisites.
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const route = path.join(root, "src/app/asset-bake-local");
try {
  await fs.access(route);
  throw new Error("asset-bake-local already exists; refusing to overwrite it.");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
await fs.mkdir(route);
let browser;
try {
  await fs.copyFile(
    path.join(root, "scripts/bake-campus-page.tsx"),
    path.join(route, "page.tsx"),
  );
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.CHROMIUM_EXECUTABLE }
      : {}),
  });
  const page = await browser.newPage();
  await page.goto(
    `${process.env.BAKE_BASE_URL ?? "http://localhost:3000"}/asset-bake-local`,
  );
  await page.waitForFunction(() => typeof window.bake === "function");
  for (let kind = 0; kind < 4; kind++) {
    const result = await page.evaluate((kind) => window.bake(kind), kind),
      output = path.join(root, "public/assets/pbr");
    const filename = kind === 0 ? "campus-geometry" : `interior-${kind}`;
    const data = Buffer.from(result.base64, "base64");
    await fs.writeFile(path.join(output, filename + ".bin.gz"), data);
    for (const [name, image] of Object.entries(result.images))
      await sharp(Buffer.from(image.split(",")[1], "base64"))
        .webp({ lossless: true })
        .toFile(path.join(output, name + ".webp"));
    console.log(
      `${filename}: ${result.meshes} meshes, ${Math.round(data.length / 1024)} KiB`,
    );
  }
} finally {
  await browser?.close();
  await fs.rm(route, { recursive: true });
}
