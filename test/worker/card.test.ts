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

test("WebP avatars stay in the SVG but reserve no space in the PNG", async (t) => {
  const avatar = new Response(Buffer.from("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA", "base64"), {
    headers: { "Content-Type": "image/webp" },
  });
  const url = `https://board.test/u/${PEOPLE[0].accounts[0]}`;
  const webp = await setup(t, { avatar });
  const svg = await webp.mf.dispatchFetch(`${url}.svg`);
  assert.match(await svg.text(), /data:image\/webp;base64,/);
  const png = await webp.mf.dispatchFetch(`${url}.png`);
  assert.equal(png.status, 200);
  const bytes = await png.arrayBuffer();

  const missing = await setup(t);
  const fallback = await missing.mf.dispatchFetch(`${url}.png`);
  assert.equal(fallback.status, 200);
  assert.deepEqual(bytes, await fallback.arrayBuffer());
});
