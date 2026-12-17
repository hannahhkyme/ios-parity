import test from "node:test";
import assert from "node:assert/strict";
import { parseCompanyInput, buildSpec, slugify, pascal } from "../cli/lib/spec.mjs";
import { guessIndustry, PROFILES } from "../cli/lib/profiles.mjs";

test("parses a pasted URL with tracking params down to the company", () => {
  const r = parseCompanyInput("https://evinova.com/?utm_source=google&gclid=abc");
  assert.deepEqual(r, { name: "Evinova", url: "https://evinova.com/" });
});

test("parses bare domains and plain names", () => {
  assert.equal(parseCompanyInput("www.gap.com").name, "Gap");
  assert.deepEqual(parseCompanyInput("Acme Robotics"), { name: "Acme Robotics", url: null });
});

test("slug and module names are platform-safe", () => {
  assert.equal(slugify("Dr. Martens & Co"), "dr-martens-co");
  assert.equal(pascal("7-Eleven"), "App7Eleven");
});

test("industry detection", () => {
  assert.equal(guessIndustry("Evinova"), "clinical");
  assert.equal(guessIndustry("First Bank"), "banking");
});

test("spec is a complete parity contract", () => {
  const spec = buildSpec({ name: "Evinova", url: "https://evinova.com/" });
  assert.equal(spec.industry, "clinical");
  assert.equal(spec.brand.primary, "#3B0030");
  const ids = new Set(spec.components.map((c) => c.id));
  assert.equal(ids.size, spec.components.length, "component ids are unique");
  for (const flow of spec.flows) for (const step of flow.steps) assert.ok(ids.has(step.target) || step.target.startsWith("tab."), `${flow.id} targets ${step.target}`);
  for (const screen of spec.screens) assert.ok(spec.components.some((c) => c.screen === screen.id), `${screen.id} has components`);
});

test("unknown companies still get a full spec with derived branding", () => {
  const spec = buildSpec({ name: "Zentrix Logistics" });
  assert.match(spec.brand.primary, /^#[0-9A-F]{6}$/i);
  assert.equal(spec.ios.bundleId, "com.paritystudio.zentrixlogistics");
  assert.ok(spec.components.length > 20);
});

test("Innodata gets branded solution content without overriding an explicit industry", () => {
  const company = parseCompanyInput("innodata.com");
  const spec = buildSpec(company);
  assert.equal(spec.company, "Innodata");
  assert.equal(spec.brand.primary, "#0170B9");
  assert.deepEqual(spec.content.items.map(({ title }) => title), ["Data Annotation", "Model Evaluation", "Synodex", "Agility PR"]);
  assert.equal(spec.flows.find(({ id }) => id === "search-filter").steps[1].text, "Synodex");
  assert.deepEqual(buildSpec({ ...company, industry: "retail" }).content, PROFILES.retail("Innodata"));
});

test("Fortitude Financial's website generates its advisory services demo", () => {
  const spec = buildSpec(parseCompanyInput("https://www.fortitudefinancial.com/"));
  assert.equal(spec.slug, "fortitudefinancial");
  assert.equal(spec.company, "Fortitude Financial");
  assert.equal(spec.industry, "banking");
  assert.equal(spec.brand.primary, "#0C3C54");
  assert.deepEqual(spec.content.items.map(({ title }) => title), ["Financial Planning", "Investment Management", "Retirement Strategies", "Legacy Planning"]);
  assert.equal(spec.flows.find(({ id }) => id === "search-filter").steps[1].text, "Retirement");
});

test("Acme Financial is a fictional financial planning customer without a website", () => {
  const spec = buildSpec(parseCompanyInput("Acme Financial"));
  assert.equal(spec.slug, "acme-financial");
  assert.equal(spec.url, null);
  assert.match(spec.tagline, /fictional/);
  assert.deepEqual(spec.content.items.map(({ title }) => title), ["Financial Planning", "Investment Planning", "Retirement Planning", "Estate Planning"]);
  assert.equal(spec.flows.find(({ id }) => id === "search-filter").steps[1].text, "Retirement");
});

test("Urban Outfitters resolves to one retail demo by domain or name", () => {
  const spec = buildSpec(parseCompanyInput("https://www.urbanoutfitters.com/new-arrivals"));
  assert.equal(spec.company, "Urban Outfitters");
  assert.equal(spec.slug, "urban-outfitters");
  assert.equal(spec.url, "https://www.urbanoutfitters.com/");
  assert.equal(spec.industry, "retail");
  assert.equal(spec.brand.primary, "#111111");
  assert.equal(spec.content.detail.primaryAction, "Add to bag");
  assert.deepEqual(spec.content.stats.filter(({ tracksBag }) => tracksBag).map(({ value }) => value), ["0 items"]);
  assert.equal(spec.flows.find(({ id }) => id === "search-filter").steps[1].text, "Nylon");
  const fromName = buildSpec(parseCompanyInput("Urban Outfitters"));
  assert.equal(fromName.slug, spec.slug);
  assert.deepEqual(fromName.content, spec.content);
});

test("WorkWave resolves to one field-service demo by domain or name", () => {
  const spec = buildSpec(parseCompanyInput("https://www.workwave.com/"));
  assert.equal(spec.slug, "workwave");
  assert.equal(spec.company, "WorkWave");
  assert.equal(spec.url, "https://www.workwave.com/");
  assert.equal(spec.content.detail.confirmation, "Stop status saved");
  assert.equal(spec.flows.find(({ id }) => id === "search-filter").steps[1].text, "Cleaning");
  const fromName = buildSpec(parseCompanyInput("WorkWave"));
  assert.equal(fromName.slug, spec.slug);
  assert.deepEqual(fromName.content, spec.content);
});

test("Blue Owl resolves to one investor-portal demo by domain or name", () => {
  const spec = buildSpec(parseCompanyInput("https://www.blueowl.com/"));
  assert.equal(spec.slug, "blue-owl");
  assert.equal(spec.company, "Blue Owl");
  assert.equal(spec.url, "https://www.blueowl.com/");
  assert.deepEqual(spec.content.items.map(({ title }) => title), [
    "Direct Lending", "GP Stakes", "Real Assets", "Distribution Notice",
  ]);
  assert.equal(spec.flows.find(({ id }) => id === "search-filter").steps[1].text, "Real");
  const fromName = buildSpec(parseCompanyInput("Blue Owl"));
  assert.equal(fromName.slug, spec.slug);
  assert.deepEqual(fromName.content, spec.content);
});
