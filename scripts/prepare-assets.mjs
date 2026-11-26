/**
 * Turns the raw brand / social assets supplied in /brand and /social-assets
 * into web-ready files under /public and /app. Safe to re-run.
 *
 *   npm run assets
 */
import { mkdir, copyFile, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const out = (...p) => path.join(root, ...p);
const BG = { r: 11, g: 8, b: 9, alpha: 1 };

async function ensure(dir) {
  await mkdir(dir, { recursive: true });
}

async function logos() {
  await ensure(out("public/brand"));
  const src = (f) => out("brand/logos", f);

  // Wordmark: trim the transparent padding so it can be sized precisely in the header.
  const wordmark = sharp(src("text-only-logo.png")).trim({ threshold: 10 });
  await wordmark.clone().resize({ width: 720 }).png({ compressionLevel: 9 }).toFile(out("public/brand/logo-wordmark.png"));

  await sharp(src("primary-logo.png"))
    .trim({ threshold: 10 })
    .resize({ width: 1000, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(out("public/brand/logo-duo.png"));

  await sharp(src("icon-logo.png"))
    .trim({ threshold: 10 })
    .resize(512, 512)
    .png({ palette: true, quality: 90, compressionLevel: 9 })
    .toFile(out("public/brand/logo-badge.png"));

  // App icons (Next.js file conventions).
  await sharp(src("icon-logo.png"))
    .trim({ threshold: 10 })
    .resize(192, 192)
    .png({ palette: true, quality: 90, compressionLevel: 9 })
    .toFile(out("app/icon.png"));
  await sharp(src("icon-logo.png"))
    .trim({ threshold: 10 })
    .resize(160, 160)
    .extend({ top: 10, bottom: 10, left: 10, right: 10, background: BG })
    .flatten({ background: BG })
    .png({ palette: true, quality: 90, compressionLevel: 9 })
    .toFile(out("app/apple-icon.png"));

  // Default social card 1200x630.
  const duo = await sharp(src("primary-logo.png")).trim({ threshold: 10 }).resize({ height: 580 }).png().toBuffer();
  const duoMeta = await sharp(duo).metadata();
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: BG } })
    .composite([
      {
        input: Buffer.from(
          `<svg width="1200" height="630"><defs><radialGradient id="g" cx="70%" cy="55%" r="60%"><stop offset="0" stop-color="#5a0a14" stop-opacity="0.55"/><stop offset="1" stop-color="#0b0809" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/><rect x="0" y="622" width="1200" height="8" fill="#E3101C"/></svg>`,
        ),
        top: 0,
        left: 0,
      },
      { input: duo, top: 25, left: Math.round((1200 - (duoMeta.width ?? 580)) / 2) },
    ])
    .jpeg({ quality: 86 })
    .toFile(out("public/og-default.jpg"));
}

async function social() {
  const platforms = await readdir(out("social-assets"));
  for (const platform of platforms) {
    const dir = out("social-assets", platform);
    const target = out("public/images/social", platform);
    await ensure(target);
    for (const file of await readdir(dir)) {
      const name = file.replace(/\.(png|jpe?g)$/i, "");
      const img = sharp(path.join(dir, file));
      const meta = await img.metadata();
      const portrait = (meta.height ?? 0) > (meta.width ?? 0);
      await img
        .resize(portrait ? { width: 720 } : { width: 1280 })
        .flatten({ background: BG })
        .jpeg({ quality: 80, mozjpeg: true })
        .toFile(path.join(target, `${name}.jpg`));
    }
  }
}

async function creators() {
  await ensure(out("public/images/creators"));
  // Karmelina — clean portrait without overlay text.
  await sharp(out("social-assets/instagram/gamer-alone-2.jpg"))
    .extract({ left: 0, top: 60, width: 720, height: 720 })
    .resize(800, 800)
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out("public/images/creators/karmelina.jpg"));
  // Stratos — upper part of a short-form thumbnail (the caption sits in the lower third).
  await sharp(out("social-assets/instagram/new-gen-consoles.jpg"))
    .extract({ left: 40, top: 80, width: 1000, height: 1000 })
    .resize(800, 800)
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out("public/images/creators/stratos.jpg"));
}

async function documents() {
  await ensure(out("public/media-kit"));
  await copyFile(out("documents/couchgamers_media_kit_final.pdf"), out("public/media-kit/couchgamers-media-kit.pdf"));
}

await logos();
await social();
await creators();
await documents();
console.log("Assets prepared.");
