import { BRAND_CONFIG } from "../shared/brand.config";
import { checkSystemDoctor } from "./media";

async function main() {
  const report = await checkSystemDoctor();
  console.log(`\n${BRAND_CONFIG.productName} (${BRAND_CONFIG.ownerZh}) — Environment Doctor\n`);
  console.log(`  Node.js : ${report.nodeVersion}`);
  console.log(`  FFmpeg  : ${report.ffmpeg.ok ? "OK" : "MISSING"} (${report.ffmpeg.version})`);
  console.log(`  FFprobe : ${report.ffprobe.ok ? "OK" : "MISSING"} (${report.ffprobe.version})`);
  console.log(`  Browser : ${report.chrome.path}\n`);
  if (!report.ok) {
    console.error("Please install FFmpeg (macOS: `brew install ffmpeg`, Ubuntu: `sudo apt install ffmpeg`).");
    process.exit(1);
  }
}

main();
