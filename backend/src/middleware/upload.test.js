// DB'siz upload testlari: ishga tushirish (backend/ ichida): node --test src/middleware/upload.test.js
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, readdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import { once } from "node:events";
import express from "express";

import { UPLOADS_DIR, detectImageExt, uploadImage } from "./upload.js";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(4)]);
const TEXT = Buffer.from("bu rasm emas, xavfli fayl");

const created = new Set();
let server, base;

async function fileCount() {
  return (await readdir(UPLOADS_DIR)).length;
}

async function send(bytes, filename, type) {
  const form = new FormData();
  form.append("image", new File([bytes], filename, { type }));
  const res = await fetch(`${base}/upload`, { method: "POST", body: form });
  const data = await res.json();
  if (typeof data.filename === "string") created.add(data.filename);
  return { status: res.status, data };
}

before(async () => {
  await mkdir(UPLOADS_DIR, { recursive: true });
  const app = express();
  app.post("/upload", uploadImage, (req, res) => {
    res.json({ filename: req.file.filename, extension: req.file.filename.split(".").pop() });
  });
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({ error: err.status === 400 ? err.message : "Server xatosi" });
  });
  server = app.listen(0);
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  for (const filename of created) {
    await unlink(join(UPLOADS_DIR, filename)).catch(() => {});
  }
});

test("detectImageExt: JPEG, PNG, WEBP baytlarini aniqlaydi", () => {
  assert.equal(detectImageExt(JPEG), "jpg");
  assert.equal(detectImageExt(PNG), "png");
  assert.equal(detectImageExt(WEBP), "webp");
  assert.equal(detectImageExt(TEXT), null);
  assert.equal(detectImageExt(PNG.subarray(0, 6)), null);
});

test("Haqiqiy JPEG, PNG, WEBP qabul qilinadi va kengaytma mos keladi", async () => {
  const cases = [
    [JPEG, "a.jpg", "image/jpeg", "jpg"],
    [PNG, "a.png", "image/png", "png"],
    [WEBP, "a.webp", "image/webp", "webp"],
  ];
  for (const [bytes, name, type, ext] of cases) {
    const beforeCount = await fileCount();
    const { status, data } = await send(bytes, name, type);
    assert.equal(status, 200, JSON.stringify(data));
    assert.equal(data.extension, ext);
    assert.equal(await fileCount(), beforeCount + 1);
  }
});

test("Soxta(formatli emas) rasm 400 qaytaradi va diskdan o'chiriladi", async () => {
  const beforeCount = await fileCount();
  const { status, data } = await send(TEXT, "soxta.png", "image/png");
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data), ["error"]);
  assert.equal(await fileCount(), beforeCount);
});

test("MIME va haqiqiy format mos kelmasa 400 va fayl o'chiriladi", async () => {
  const beforeCount = await fileCount();
  const { status, data } = await send(JPEG, "soxta.png", "image/png");
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data), ["error"]);
  assert.equal(await fileCount(), beforeCount);
});

test("Ruxsat etilmagan MIME (haqiqiy PNG bayti bilan ham) 400 qaytaradi", async () => {
  const beforeCount = await fileCount();
  const { status, data } = await send(PNG, "a.txt", "text/plain");
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data), ["error"]);
  assert.equal(await fileCount(), beforeCount);
});

test("5 MB dan oshgan rasm 400 qaytaradi va fayl qoldirmaydi", async () => {
  const beforeCount = await fileCount();
  const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]);
  const { status, data } = await send(big, "katta.png", "image/png");
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data), ["error"]);
  assert.equal(await fileCount(), beforeCount);
});
