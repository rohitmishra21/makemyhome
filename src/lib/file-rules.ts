import { FILE_SIZE_LIMITS } from "@/lib/constants";

/** Image types the browser accepts; HEIC is converted to JPEG before upload (DB Design D16). */
const HEIC_TYPES = ["image/heic", "image/heif"];
export const ACCEPT_UPLOADS = [...Object.keys(FILE_SIZE_LIMITS), ...HEIC_TYPES, ".heic", ".heif"].join(",");

const MB = 1024 * 1024;

/** Client-side check before upload (the server checks again). Returns an error message or null. */
export function checkUploadFile(file: { type: string; size: number; name: string }): string | null {
  const isHeic = HEIC_TYPES.includes(file.type) || /\.(heic|heif)$/i.test(file.name);
  const limit = isHeic ? 10 * MB : FILE_SIZE_LIMITS[file.type];
  if (!limit) return "Use a photo (JPG, PNG, WEBP, HEIC) or a PDF.";
  if (file.size > limit) {
    return file.type === "application/pdf"
      ? "PDFs can be up to 25 MB."
      : "Photos can be up to 10 MB.";
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Completion / site photos: images only (no PDF). */
export const ACCEPT_PHOTOS = ACCEPT_UPLOADS.split(",")
  .filter((t) => t !== "application/pdf")
  .join(",");

/** Like checkUploadFile, but a PDF is not a photo. */
export function checkPhotoFile(file: { type: string; size: number; name: string }): string | null {
  if (file.type === "application/pdf") return "Use a photo (JPG, PNG, WEBP, HEIC).";
  const error = checkUploadFile(file);
  return error === "Use a photo (JPG, PNG, WEBP, HEIC) or a PDF." ? "Use a photo (JPG, PNG, WEBP, HEIC)." : error;
}
