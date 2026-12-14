import { mkdir, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const TEXTURES_DIR = resolve("public/textures");
const HDRI_DIR = resolve("public/hdri");

const TEXTURE_SETS = [
  { id: "wood_planks_grey", maps: ["Diffuse", "nor_gl", "Rough"] },
  { id: "painted_plaster_wall", maps: ["Diffuse", "nor_gl", "Rough"] },
  { id: "brushed_concrete", maps: ["Diffuse", "nor_gl", "Rough"] },
  { id: "american_walnut_veneer", maps: ["Diffuse", "nor_gl", "Rough"] },
  { id: "velour_velvet", maps: ["Diffuse", "nor_gl", "Rough"] },
  { id: "waffle_pique_cotton", maps: ["Diffuse", "nor_gl", "Rough"] },
  { id: "ribbed_corduroy", maps: ["Diffuse", "nor_gl", "Rough"] },
];

const MAP_ALIAS = {
  Diffuse: "diff",
  nor_gl: "nor",
  Rough: "rough",
};

async function exists(filePath) {
  return stat(filePath)
    .then((s) => s.isFile() && s.size > 0)
    .catch(() => false);
}

async function download(url, dest) {
  if (await exists(dest)) {
    return false;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed ${url}: ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(resolve(dest, ".."), { recursive: true });
  await writeFile(dest, buf);
  return true;
}

async function main() {
  await mkdir(TEXTURES_DIR, { recursive: true });
  await mkdir(HDRI_DIR, { recursive: true });

  for (const set of TEXTURE_SETS) {
    const info = await fetch(`https://api.polyhaven.com/files/${set.id}`).then((r) => r.json());
    for (const mapKey of set.maps) {
      const entry = info?.[mapKey]?.["1k"]?.jpg;
      if (!entry?.url) {
        throw new Error(`Missing 1k jpg for ${set.id}.${mapKey}`);
      }
      const dest = resolve(TEXTURES_DIR, set.id, `${MAP_ALIAS[mapKey]}.jpg`);
      const fetched = await download(entry.url, dest);
      console.log(`${fetched ? "Downloaded" : "Cached"} ${set.id}/${MAP_ALIAS[mapKey]}.jpg`);
    }
  }

  const hdriInfo = await fetch("https://api.polyhaven.com/files/en_suite").then((r) => r.json());
  const hdrUrl = hdriInfo?.hdri?.["1k"]?.hdr?.url;
  if (!hdrUrl) {
    throw new Error("Missing en_suite 1k hdr");
  }
  const hdrDest = resolve(HDRI_DIR, "en_suite_1k.hdr");
  const hdrFetched = await download(hdrUrl, hdrDest);
  console.log(`${hdrFetched ? "Downloaded" : "Cached"} hdri/en_suite_1k.hdr`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
