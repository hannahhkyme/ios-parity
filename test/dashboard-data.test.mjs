import test from "node:test";
import { execFileSync } from "node:child_process";

test("home lists only Acme Financial and Blue Owl while hidden customers remain directly accessible", () => {
  execFileSync(process.execPath, ["--input-type=module", "-e", `
    import assert from "node:assert/strict";
    import { getCustomer, listHomeCustomers } from "./lib/data.js";

    const home = new Set(listHomeCustomers().map(({ slug }) => slug));
    assert.ok(home.has("acme-financial"));
    assert.deepEqual(home, new Set(["acme-financial", "blue-owl"]));
    for (const slug of ["evinova", "innodata", "fortitudefinancial", "urban-outfitters", "workwave"]) {
      assert.ok(!home.has(slug), \`\${slug} must be hidden from home\`);
      assert.equal(getCustomer(slug)?.slug, slug);
    }
  `], { cwd: new URL("../dashboard/", import.meta.url) });
});
