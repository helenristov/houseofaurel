import { createServerFn } from "@tanstack/react-start";
import { getProduct } from "./catalog";

export type DressResult =
  | { ok: true; image: string }
  | { ok: false; error: string };

const ORDER = ["dress", "outer", "top", "bottom", "shoes", "extra"] as const;

function outfitLines(productIds: string[]) {
  const products = productIds
    .map(getProduct)
    .filter((p): p is NonNullable<typeof p> => !!p)
    .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  return products
    .map((p) => `${p.category}: ${p.name}, ${p.color} ${p.fabric}`)
    .join("\n");
}

function imageFromBody(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return;
  const record = body as Record<string, unknown>;
  if (typeof record.url === "string") return record.url;
  const data = record.data;
  if (Array.isArray(data) && data[0] && typeof data[0] === "object") {
    const first = data[0] as Record<string, unknown>;
    if (typeof first.url === "string") return first.url;
    if (typeof first.b64_json === "string") return `data:image/jpeg;base64,${first.b64_json}`;
  }
  return;
}

async function asDataUrl(src: string) {
  if (src.includes("..")) return "";
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  if (src.startsWith("/images/")) {
    const buf = await readFile(join(process.cwd(), "public", src.slice(1)));
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  }
  if (!src.startsWith("https://")) return "";
  const res = await fetch(src, { redirect: "follow", signal: AbortSignal.timeout(5000) });
  if (!res.ok) return "";
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000 || buf.length > 1_800_000) return "";
  const type = res.headers.get("content-type") ?? "";
  const kind = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpeg";
  return `data:image/${kind};base64,${buf.toString("base64")}`;
}

export const dressMuse = createServerFn({ method: "POST" })
  .validator((input: { image?: string; productIds?: string[]; notes?: { category?: string; name?: string; color?: string; fabric?: string; visual?: string; image?: string }[] }) => {
    const image = (input.image ?? "").trim();
    const localMuse = image.match(/^\/images\/muses\/([a-z0-9-]+)\.jpg$/);
    if (!image.startsWith("data:image/") && !localMuse) {
      throw new Error("That photo can’t be dressed.");
    }
    if (image.startsWith("data:image/") && image.length > 2_800_000) {
      throw new Error("That photo is too large. Try a smaller one.");
    }
    const productIds = [...new Set(input.productIds ?? [])].filter((id) => getProduct(id)).slice(0, 6);
    const notes = (input.notes ?? [])
      .slice(0, 6)
      .map((note) => ({
        category: (note.category ?? "extra").slice(0, 12),
        name: (note.name ?? "").trim().slice(0, 80),
        color: (note.color ?? "").trim().slice(0, 40),
        fabric: (note.fabric ?? "").trim().slice(0, 40),
        visual: (note.visual ?? "").trim().slice(0, 180),
        image: (note.image ?? "").trim().slice(0, 500),
      }))
      .filter((note) => note.name);
    if (productIds.length + notes.length === 0) throw new Error("Pin a piece first.");
    return { image, productIds, notes };
  })
  .handler(async ({ data }): Promise<DressResult> => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return { ok: false, error: "Try-on isn’t available right now." };
    }

    const extra = data.notes
      .map((note) => `${note.category}: ${note.name}, ${note.color} ${note.fabric}. ${note.visual}`)
      .join("\n");
    const garmentUrls = (
      await Promise.all(
        data.notes.map(async (note) => {
          try {
            return await asDataUrl(note.image);
          } catch {
            return "";
          }
        }),
      )
    ).filter(Boolean).slice(0, 4);

    let imageUrl = data.image;
    if (!imageUrl.startsWith("data:")) {
      const { readFile } = await import("node:fs/promises");
      const { join } = await import("node:path");
      const name = imageUrl.slice("/images/muses/".length);
      const buf = await readFile(join(process.cwd(), "public/images/muses", name));
      imageUrl = `data:image/jpeg;base64,${buf.toString("base64")}`;
    }

    const prompt = [
      garmentUrls.length
        ? "The first image is the person. Each following image is a garment to put on them. Use those exact pieces."
        : "Virtual fitting. Edit only the clothing and accessories.",
      "Keep the same person, face, hair, skin, body, pose, framing, and background.",
      "No extra people, no text, no logos, no monograms.",
      [outfitLines(data.productIds), extra].filter(Boolean).join("\n"),
    ].join("\n");

    const images = [{ url: imageUrl, type: "image_url" }, ...garmentUrls.map((url) => ({ url, type: "image_url" }))];

    try {
      const res = await fetch("https://api.x.ai/v1/images/edits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-imagine-image-2.0",
          prompt,
          ...(garmentUrls.length ? { images } : { image: images[0] }),
        }),
      });
      const body = (await res.json().catch(() => null)) as unknown;
      if (!res.ok) {
        const message =
          body && typeof body === "object" && "error" in body
            ? JSON.stringify((body as { error: unknown }).error).slice(0, 180)
            : `Try-on failed (${res.status}).`;
        return { ok: false, error: message };
      }
      const image = imageFromBody(body);
      if (!image) return { ok: false, error: "Try-on returned no image." };
      if (image.startsWith("https://")) {
        try {
          const fetched = await fetch(image, { signal: AbortSignal.timeout(8000) });
          if (fetched.ok) {
            const buf = Buffer.from(await fetched.arrayBuffer());
            if (buf.length > 1000 && buf.length < 2_500_000) {
              return { ok: true, image: `data:image/jpeg;base64,${buf.toString("base64")}` };
            }
          }
        } catch {
          // Fall back to the remote address if the copy fails.
        }
      }
      return { ok: true, image };
    } catch {
      return { ok: false, error: "Couldn’t reach the fitting room." };
    }
  });
