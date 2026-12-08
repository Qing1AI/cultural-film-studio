import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, "..");
export const PROJECTS_DIR = path.join(REPO_ROOT, "projects");
export const SHARED_ASSETS_DIR = path.join(REPO_ROOT, "shared", "assets");
export const DIST_STUDIO_DIR = path.join(REPO_ROOT, "dist", "studio");
export const ENGINE_ENTRY = path.join(REPO_ROOT, "engine", "index.ts");

export function assertSafeSlug(slug: string): string {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(slug)) {
    throw new Error(`Invalid project slug: "${slug}". Use letters, numbers, "-" or "_".`);
  }
  return slug;
}

export function getProjectDir(slug: string): string {
  const safe = assertSafeSlug(slug);
  return path.join(PROJECTS_DIR, safe);
}

export function getProjectJsonPath(slug: string): string {
  return path.join(getProjectDir(slug), "project.json");
}

export function ensureProjectSubdirs(slug: string): void {
  const base = getProjectDir(slug);
  for (const sub of ["stills", "videos", "strips", "audio", "brand", "out", "tmp"]) {
    fs.mkdirSync(path.join(base, sub), { recursive: true });
  }
}

export function detectChromeExecutable(): string | undefined {
  if (process.env.CHROME_EXECUTABLE && fs.existsSync(process.env.CHROME_EXECUTABLE)) {
    return process.env.CHROME_EXECUTABLE;
  }
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}
