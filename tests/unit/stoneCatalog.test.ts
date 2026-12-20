import { afterEach, describe, expect, it, vi } from "vitest";
import { loadStoneCatalog } from "../../src/catalog/stoneCatalog";

const material = {
  name: "Obsidiana",
  diameterMm: 10,
  color: "#24252b",
  textureUrl: "assets/materials/obsidiana.webp",
  roughness: 0.2,
};

function load(body: string) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body)));
  return loadStoneCatalog(new AbortController().signal);
}

afterEach(() => vi.unstubAllGlobals());

describe("editable stone catalog", () => {
  it.each([
    ["empty", "[]"],
    ["malformed JSON", "{broken"],
    ["non-array", "{}"],
    ["duplicate names at the same diameter", JSON.stringify([material, { ...material, name: " Obsidiana " }])],
  ])("rejects a %s catalog", async (_, body) => {
    await expect(load(body)).rejects.toThrow();
  });

  it.each([
    ["diameter", { diameterMm: 6 }],
    ["texture path", { textureUrl: "assets/materials/../obsidiana.webp" }],
    ["bump path", { bumpUrl: "https://example.com/relief.webp" }],
    ["color", { color: "black" }],
    ["roughness", { roughness: 1.2 }],
    ["metalness", { metalness: -0.1 }],
    ["clearcoat", { clearcoat: "0.4" }],
    ["unknown finish", { finish: "satin" }],
    ["matte finish for obsidian", { finish: "matte" }],
    ["original finish for black agate", { name: "Ágata negra" }],
    ["matte black agate at 8 mm", { name: "Ágata negra", diameterMm: 8, finish: "matte" }],
  ])("rejects an invalid %s", async (_, override) => {
    await expect(load(JSON.stringify([{ ...material, ...override }]))).rejects.toThrow();
  });

  it("accepts a shared name with different textures at different diameters", async () => {
    const smaller = { ...material, diameterMm: 8, textureUrl: "assets/materials/obsidiana-8.webp" };
    const result = await load(JSON.stringify([material, smaller]));
    expect(result.map(({ stone, textureUrl }) => [stone.diameterMm, textureUrl])).toEqual([
      [10, material.textureUrl], [8, smaller.textureUrl],
    ]);
  });
});
