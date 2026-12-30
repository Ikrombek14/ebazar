// Rasm yuklash: faqat jpg/png/webp, eng ko'pi 5 MB (docs/SECURITY.md).
// Mijoz yuborgan MIME'ga ishonilmaydi: fayl boshidagi baytlar (magic bytes) tekshiriladi.
import { randomUUID } from "node:crypto";
import { mkdir, open, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import multer from "multer";

export const UPLOADS_DIR = fileURLToPath(new URL("../../uploads/", import.meta.url));
export const uploadsUrl = (filename) => `/uploads/${filename}`;

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// JPEG: FF D8 FF · PNG: 89 50 4E 47 0D 0A 1A 0A · WEBP: RIFF....WEBP
export function detectImageExt(bytes) {
  if (!bytes || bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.subarray(0, 8).equals(PNG_SIGNATURE)) return "png";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    return "webp";
  }
  return null;
}

async function readHeader(path) {
  const handle = await open(path, "r");
  try {
    const bytes = Buffer.alloc(12);
    const { bytesRead } = await handle.read(bytes, 0, 12, 0);
    return bytes.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await mkdir(UPLOADS_DIR, { recursive: true });
      cb(null, UPLOADS_DIR);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype];
    cb(null, `${Date.now()}-${randomUUID()}.${ext}`);
  },
});

const multerSingle = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!MIME_TO_EXT[file.mimetype]) {
      return cb(Object.assign(new Error("Faqat jpg, png yoki webp rasm yuklash mumkin"), { status: 400 }));
    }
    cb(null, true);
  },
}).single("image");

// Diskka yozilgandan keyin haqiqiy formatni tekshiradi; mos kelmasa faylni o'chiradi.
export function uploadImage(req, res, next) {
  multerSingle(req, res, async (err) => {
    if (err) {
      if (err.name === "MulterError") {
        const message =
          err.code === "LIMIT_FILE_SIZE"
            ? "Rasm hajmi 5 MB dan oshmasligi kerak"
            : "Rasm yuklashda xatolik";
        return next(Object.assign(new Error(message), { status: 400 }));
      }
      return next(err.status ? err : Object.assign(new Error("Rasm yuklashda xatolik"), { status: 400 }));
    }
    const file = req.file;
    if (!file) return next();

    try {
      const actualExt = detectImageExt(await readHeader(file.path));
      if (actualExt !== MIME_TO_EXT[file.mimetype]) {
        await unlink(file.path).catch(() => {});
        delete req.file;
        return next(
          Object.assign(new Error("Rasm formati noto'g'ri: faqat jpg, png yoki webp"), { status: 400 })
        );
      }
      next();
    } catch {
      await unlink(file.path).catch(() => {});
      delete req.file;
      next(Object.assign(new Error("Rasmni tekshirib bo'lmadi"), { status: 400 }));
    }
  });
}
