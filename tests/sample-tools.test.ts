// The sample tool documents (scripts/seed/sample-tools.json, written to test.civil by scripts/seed/sample-data.mjs) must still be what
// the app's own modules build — a tool change that breaks them fails here. Refresh: SAMPLE_TOOLS_UPDATE=1 npx vitest run tests/sample-tools.test.ts
import { expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { buildSampleTools } from "../scripts/seed/sample-tools";

const FILE = "scripts/seed/sample-tools.json";

it("the committed sample tool documents match a fresh build", async () => {
  const { projects, shards, inspections, docs } = await buildSampleTools();
  const fresh = { account: "test.civil@engspace.test", projects, shards, inspections, ids: docs.map((d) => d.id) };
  if (process.env.SAMPLE_TOOLS_UPDATE) writeFileSync(FILE, JSON.stringify(fresh));
  expect(JSON.parse(readFileSync(FILE, "utf8"))).toEqual(JSON.parse(JSON.stringify(fresh)));
  expect(docs.every((d) => /^dsmpl[a-z2-7]{15}$/.test(d.id))).toBe(true);
  expect(new Set(docs.map((d) => d.kind)).size).toBe(19);
});
