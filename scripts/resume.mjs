// Regenerate the printable copy with npm run resume:pdf after changing the résumé.
import { chromium } from "playwright";
import { copyFile } from "node:fs/promises";
import { origin, previewPage } from "./build-preview.mjs";
const browser = await chromium.launch({ timeout: 90000 });
try {
  const page = await previewPage(browser);
  await page.emulateMedia({ media: "print" });
  await page.goto(origin + "/resume");
  await page.locator(".sheet .sheet-papers").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({
    preferCSSPageSize: true,
    format: "Letter",
    tagged: true,
    path: "build/resume.pdf",
  });
  if ((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length !== 1) {
    throw Error("Review résumé layout before replacing the single-page PDF.");
  }
  await copyFile("build/resume.pdf", "public/resume.pdf");
} finally {
  await browser.close();
}
