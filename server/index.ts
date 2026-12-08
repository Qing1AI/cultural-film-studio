import fs from "node:fs";
import path from "node:path";
import express from "express";
import { BRAND_CONFIG } from "../shared/brand.config";
import { createApiRouter } from "./api";
import { DIST_STUDIO_DIR, PROJECTS_DIR, REPO_ROOT, SHARED_ASSETS_DIR } from "./paths";

const PORT = Number(process.env.PORT || 3456);
const HOST = process.env.HOST || "127.0.0.1";

async function main() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  const origin = `http://${HOST}:${PORT}`;

  // 1. REST + SSE API
  app.use("/api", createApiRouter(() => origin));

  // 2. Static media serving with CORS (required for Remotion @font-face) + HTTP Range support
  const allowLocalCors: express.RequestHandler = (_req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  };
  app.use(
    "/projects",
    allowLocalCors,
    express.static(PROJECTS_DIR, {
      acceptRanges: true,
      etag: true,
      maxAge: 0,
    })
  );
  app.use(
    "/shared-assets",
    allowLocalCors,
    express.static(SHARED_ASSETS_DIR, {
      acceptRanges: true,
      etag: true,
      maxAge: "1d",
    })
  );

  // 3. Frontend Studio UI: use built dist/studio if present (unless NODE_ENV=development), else Vite middleware
  const useBuilt = process.env.NODE_ENV !== "development" && fs.existsSync(path.join(DIST_STUDIO_DIR, "index.html"));

  if (useBuilt) {
    app.use(express.static(DIST_STUDIO_DIR));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(DIST_STUDIO_DIR, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      configFile: path.join(REPO_ROOT, "vite.config.ts"),
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log("");
    console.log("  ┌────────────────────────────────────────────────────────────┐");
    console.log(`  │  ${BRAND_CONFIG.productName} · ${BRAND_CONFIG.subtitleZh}`);
    console.log(`  │  ${BRAND_CONFIG.copyrightNotice} (${BRAND_CONFIG.ownerEn})`);
    console.log(`  │  ${BRAND_CONFIG.licenseShortLabel}`);
    console.log("  ├────────────────────────────────────────────────────────────┤");
    console.log(`  │  Studio URL : ${origin}`);
    console.log(`  │  Mode       : ${useBuilt ? "Production Bundle" : "Vite Live Dev Middleware"}`);
    console.log("  └────────────────────────────────────────────────────────────┘");
    console.log("");
  });
}

main().catch((err) => {
  console.error("Failed to start studio server:", err);
  process.exit(1);
});
