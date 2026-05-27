import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(root, "flower");
const outputDir = path.join(root, "public", "flower");
const runtimeModules =
  "/Users/alice/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules";
const python =
  "/Users/alice/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";
const execFileAsync = promisify(execFile);

async function loadSharp() {
  try {
    return (await import("sharp")).default;
  } catch {
    try {
      const require = createRequire(path.join(runtimeModules, "package.json"));
      return require("sharp");
    } catch {
      return null;
    }
  }
}

const sharp = await loadSharp();
const supported = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif"]);

if (!sharp) {
  const { stdout, stderr } = await execFileAsync(python, [path.join(root, "scripts", "optimize-images.py")]);
  if (stdout) process.stdout.write(stdout);
  if (stderr) process.stderr.write(stderr);
  process.exit(0);
}

async function collectImages(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectImages(fullPath)));
    } else if (supported.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files.sort((a, b) => a.localeCompare(b));
}

function slugify(value) {
  return path
    .basename(value, path.extname(value))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

await mkdir(outputDir, { recursive: true });

const files = await collectImages(sourceDir);
const manifest = [];

for (const [index, file] of files.entries()) {
  const base = `${String(index + 1).padStart(2, "0")}-${slugify(file) || "flower"}`;
  const output = sharp ? `${base}.webp` : `${base}.jpg`;
  const outputPath = path.join(outputDir, output);
  let info;

  const image = sharp(file, { failOn: "none" }).rotate();
  const metadata = await image.metadata();
  const width = metadata.width || 1600;
  const targetWidth = Math.min(width, 1800);

  await image
    .resize({ width: targetWidth, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(outputPath);

  info = await sharp(outputPath).metadata();

  const optimized = await stat(outputPath);
  manifest.push({
    src: `./public/flower/${output}`,
    alt: `Alice Floral composition ${index + 1}`,
    width: info.width,
    height: info.height,
    tone: optimized.size > 900000 ? "Large study" : "Seasonal study",
  });
}

await writeFile(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Optimized ${manifest.length} image${manifest.length === 1 ? "" : "s"}.`);
