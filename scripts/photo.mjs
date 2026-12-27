// Prints one of your own photos in the story's ink and puts it in a slot: npm run photo -- <file> <slot>
// Slots are the keys of content/photos.json. The photo is cropped to the slot's current shape.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const list = "content/photos.json";
const photos = JSON.parse(readFileSync(list, "utf8"));
const [file, slot] = process.argv.slice(2);
const old = photos[slot];
if (!file || !old) throw new Error(`usage: npm run photo -- <file> <slot>\nslots: ${Object.keys(photos).join(", ")}`);
if (old.src.endsWith(".avif") || slot === "home-bridge") throw new Error(`${slot} blends into the page, so it needs doing by hand`);

const { data, info } = await sharp(file).rotate().resize(old.w, old.h, { fit: "cover", position: "attention" }).greyscale().normalise({ lower: 1, upper: 99 }).sharpen({ sigma: 1 }).raw().toBuffer({ resolveWithObject: true });
const orange = [255, 123, 38], ink = 20, solid = 42, clear = 208; // brightness printed fully, and not at all
const out = Buffer.alloc(info.width * info.height * 3);
for (let i = 0; i < info.width * info.height; i++) {
  const a = Math.min(1, Math.max(0, (clear - data[i * info.channels]) / (clear - solid)));
  for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(ink * a + orange[c] * (1 - a));
}
// A new name, so nobody is served the old picture from cache. Writing the pixels anew also drops location data.
const src = `/story/my-${slot}.webp`;
await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 62, effort: 6 }).toFile(`public${src}`);
photos[slot] = { src, w: info.width, h: info.height };
writeFileSync(list, JSON.stringify(photos, null, 2) + "\n");
console.log(`${slot} is now ${src}. Update its alt text in components/voyage/.`);
