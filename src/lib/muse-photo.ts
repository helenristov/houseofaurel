const MAX_EDGE = 1600;

function toJpegDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const edge = Math.max(img.naturalWidth, img.naturalHeight);
        if (!edge) {
          reject(new Error("empty"));
          return;
        }
        const scale = Math.min(1, MAX_EDGE / edge);
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });
}

/** A displayable URL for a user photo. Prefers a resized JPEG, falls back to the original file. */
export async function readMusePhoto(file: File): Promise<string> {
  try {
    return await toJpegDataUrl(file);
  } catch {
    const looksLikeImage =
      file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name);
    if (!looksLikeImage && file.type) throw new Error("decode");
    return URL.createObjectURL(file);
  }
}
