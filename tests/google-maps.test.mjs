import assert from "node:assert/strict";
import { test } from "node:test";

import { loadSourceModule } from "./helpers.mjs";

const { locations } = loadSourceModule("src/data/locations.ts");
const { getGoogleMapsEmbedUrl } = loadSourceModule("src/lib/google-maps.ts");

test("keyless maps pin every shop's coordinates at a local zoom instead of searching for its place ID", () => {
  for (const location of locations) {
    const url = new URL(getGoogleMapsEmbedUrl(location));
    const coordinates = `${location.latitude},${location.longitude}`;

    assert.equal(url.origin, "https://www.google.com");
    assert.equal(url.pathname, "/maps");
    assert.equal(url.searchParams.get("output"), "embed");
    assert.equal(url.searchParams.get("q"), coordinates);
    assert.equal(url.searchParams.get("ll"), coordinates);
    assert.equal(url.searchParams.get("z"), "15");
    assert.equal(url.searchParams.has("key"), false);
  }
});

test("keyed maps retain the exact place listing and center on each shop at a local zoom", () => {
  for (const location of locations) {
    const url = new URL(getGoogleMapsEmbedUrl({ ...location, apiKey: " test-key " }));

    assert.equal(url.pathname, "/maps/embed/v1/place");
    assert.equal(url.searchParams.get("key"), "test-key");
    assert.equal(url.searchParams.get("q"), `place_id:${location.placeId}`);
    assert.equal(url.searchParams.get("center"), `${location.latitude},${location.longitude}`);
    assert.equal(url.searchParams.get("zoom"), "15");
  }
});

test("maps without coordinates use an encoded address and never send a place ID to the keyless embed", () => {
  const address = "A & B, San Diego, CA";
  for (const apiKey of [undefined, "", "   "]) {
    const url = new URL(getGoogleMapsEmbedUrl({ address, placeId: "example-place", apiKey }));

    assert.equal(url.searchParams.get("q"), address);
    assert.equal(url.searchParams.get("z"), "15");
    assert.equal(url.searchParams.has("ll"), false);
  }

  const url = new URL(getGoogleMapsEmbedUrl({ address, apiKey: "test-key" }));
  assert.equal(url.searchParams.get("q"), address);
  assert.equal(url.searchParams.get("zoom"), "15");
  assert.equal(url.searchParams.has("center"), false);
});

test("map centers accept zero coordinates and ignore incomplete or nonfinite coordinate pairs", () => {
  const location = { address: "San Diego, CA", latitude: 0, longitude: 0 };
  const url = new URL(getGoogleMapsEmbedUrl(location));
  assert.equal(url.searchParams.get("q"), "0,0");
  assert.equal(url.searchParams.get("ll"), "0,0");

  for (const coordinates of [
    { latitude: 32.7 },
    { longitude: -117.1 },
    { latitude: NaN, longitude: -117.1 },
    { latitude: 32.7, longitude: Infinity },
  ]) {
    const url = new URL(getGoogleMapsEmbedUrl({ address: location.address, ...coordinates }));
    assert.equal(url.searchParams.get("q"), location.address);
    assert.equal(url.searchParams.has("ll"), false);
  }
});
