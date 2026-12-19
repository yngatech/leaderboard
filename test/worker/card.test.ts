import assert from "node:assert/strict";
import test from "node:test";
import { PEOPLE } from "../../worker/github.ts";
import { setup } from "./fixture.ts";

test("profile previews and README cards keep separate image formats", async (t) => {
  const { mf } = await setup(t);
  const url = `https://board.test/u/${PEOPLE[0].accounts[0]}`;
  const png = await mf.dispatchFetch(`${url}.png`);
  assert.equal(png.status, 200);
  assert.equal(png.headers.get("Content-Type"), "image/png");
  const bytes = Buffer.from(await png.arrayBuffer());
  assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
  const svg = await mf.dispatchFetch(`${url}.svg`);
  assert.match(await svg.text(), /<svg\s/);
  const again = await mf.dispatchFetch(`${url}.png`);
  assert.equal(again.headers.get("X-Board-Cache"), "HIT");
  assert.deepEqual(Buffer.from(await again.arrayBuffer()), bytes);
});
