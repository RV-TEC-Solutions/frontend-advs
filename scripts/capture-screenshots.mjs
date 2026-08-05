import { mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { join } from "node:path";

const baseUrl = process.env.DASHBOARD_BASE_URL || "http://localhost:3000";
const chrome = process.env.CHROME_BIN || "/usr/bin/google-chrome";
const outDir = join(process.cwd(), "screenshots");

const routes = [
  ["/", "home"],
  ["/audiencias", "audiencias"],
  ["/prazos", "prazos"],
  ["/pendencias", "pendencias"],
  ["/responsaveis", "responsaveis"],
  ["/processos", "processos"],
  ["/processos/10482", "processo-detalhe"],
  ["/aniversariantes", "aniversariantes"],
  ["/inspiracao", "inspiracao"],
  ["/institucional", "institucional"],
];

const viewports = [
  ["desktop", "1920,1080"],
  ["mobile", "390,844"],
];

if (process.env.CAPTURE_4K === "true") {
  viewports.push(["tv-4k", "3840,2160"]);
}

await mkdir(outDir, { recursive: true });

for (const [viewportName, size] of viewports) {
  for (const [route, name] of routes) {
    const file = join(outDir, `${viewportName}-${name}.png`);
    const url = `${baseUrl}${route}`;
    await runChrome([
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-sandbox",
      "--virtual-time-budget=5000",
      `--window-size=${size}`,
      `--screenshot=${file}`,
      url,
    ]);
    console.log(`${file} <- ${url}`);
  }
}

function runChrome(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(chrome, args, { stdio: "inherit" });
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Chrome exited with code ${code}`));
    });
    child.once("error", reject);
  });
}
