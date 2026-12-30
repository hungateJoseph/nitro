import { readFile } from "node:fs/promises";
import { join } from "pathe";
import { afterAll, describe, expect, it } from "vitest";
import { cleanupFixtures, prerenderFixture } from "./_utils.ts";

describe("prerender routes with encoded reserved characters", () => {
  afterAll(async () => {
    await cleanupFixtures(["reserved-escapes-fixture"]);
  });

  it("requests the route by the path that was linked or configured", async () => {
    const { outDir } = await prerenderFixture("reserved-escapes-fixture", {
      config: {
        prerender: {
          crawlLinks: true,
          routes: ["/", "/tags/c%2B%2B", "/tags/100%25", "/tags/über"],
          failOnError: true,
        },
      },
    });

    const rendered = async (file: string) => {
      const html = await readFile(join(outDir, "public", file), "utf8");
      return html.match(/<body>rendered (.*)<\/body>/)?.[1];
    };

    // crawled and configured routes keep the escape of a reserved character as it is
    expect(await rendered("tags/c%23/index.html")).toBe("/tags/c%23");
    expect(await rendered("tags/c%2B%2B/index.html")).toBe("/tags/c%2B%2B");

    // other routes are encoded as before
    expect(await rendered("café/index.html")).toBe("/caf%C3%A9");
    expect(await rendered("tags/100%/index.html")).toBe("/tags/100%25");
    expect(await rendered("tags/über/index.html")).toBe("/tags/%C3%BCber");
  }, 120_000);
});
