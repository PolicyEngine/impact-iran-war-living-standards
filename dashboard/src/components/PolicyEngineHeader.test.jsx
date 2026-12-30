// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import tailwind from "@tailwindcss/postcss";
import { chromium } from "playwright-core";
import postcss from "postcss";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import PolicyEngineHeader from "./PolicyEngineHeader";

it("keeps all five navigation links on screen at 375px", async () => {
  const from = "app/globals.css";
  const { css } = await postcss([tailwind()]).process(readFileSync(from), { from });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN ||
      ["/usr/bin/chromium", "/usr/bin/google-chrome"].find(existsSync),
  });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
    await page.route("**/policyengine-white.svg", (route) =>
      route.fulfill({ path: "public/assets/logos/policyengine-white.svg" }),
    );
    await page.setContent(
      `<base href="https://dashboard.test/"><style>${css}</style>${renderToStaticMarkup(<PolicyEngineHeader />)}`,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    for (const name of ["Research", "Model", "API", "About", "Donate"]) {
      const link = page.getByRole("link", { name, exact: true });
      const box = await link.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
      await link.click({ trial: true });
    }
  } finally {
    await browser.close();
  }
}, 60000);
