import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";

const ROOT = new URL("../", import.meta.url);

test("keeps the viewport edge-to-edge and exposes resolved safe-area utilities", async () => {
  const [layout, css] = await Promise.all([
    readFile(new URL("src/app/layout.tsx", ROOT), "utf8"),
    readFile(new URL("src/app/globals.css", ROOT), "utf8"),
  ]);

  expect(layout).toContain('viewportFit: "cover"');
  for (const edge of ["top", "right", "bottom", "left"]) {
    expect(css).toContain(`env(safe-area-inset-${edge}, 0px)`);
    expect(css).toContain(`var(--eazo-safe-area-${edge}, 0px)`);
    expect(css).toContain(`--safe-${edge}: max(`);
  }
  expect(css).toContain("@utility safe-pt");
  expect(css).toContain("@utility safe-pb");
  expect(css).toContain("@utility safe-px");
  expect(css).not.toMatch(
    /(?:html|body)\s*\{[^}]*padding-(?:top|bottom):\s*var\(--safe-/s,
  );
});

test("root layout reserves insets once and sizes fullscreen pages inside them", async () => {
  const [layout, css] = await Promise.all([
    readFile(new URL("src/app/layout.tsx", ROOT), "utf8"),
    readFile(new URL("src/app/globals.css", ROOT), "utf8"),
  ]);
  expect(layout).toMatch(/<div className="eazo-app-root">\s*\{children\}\s*<\/div>/);
  const root = css.match(/\.eazo-app-root\s*\{([^}]+)\}/)?.[1];
  expect(root).toContain("padding: var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)");
  expect(root).toContain("--app-height: calc(100dvh - var(--safe-top) - var(--safe-bottom))");
  expect(css).toMatch(/\.eazo-app-root:has\(> \[data-eazo-immersive\]\)\s*\{[^}]*--app-height: 100dvh;[^}]*padding: 0;/);
  expect(css).toMatch(/\.eazo-app-root > \.eazo-glass,[^{]+\{\s*min-height: var\(--app-height\);/);
  for (const prefix of ["", "min-"]) {
    const rule = `.eazo-app-root > :is(.${prefix}h-dvh, .${prefix}h-screen)`;
    const size = `${prefix}height: var(--app-height);`;
    expect(css).toContain(`${rule} {\n  ${size}`);
    expect(css).toContain(`@utility ${prefix}h-app {\n  ${size}`);
  }
});
