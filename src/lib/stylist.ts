import { createServerFn } from "@tanstack/react-start";
import { catalogDigest, localSearch, PRODUCTS, LOOKS } from "./catalog";

export type StylistResult = {
  ok: true;
  title: string;
  note: string;
  productIds: string[];
  lookId?: string;
  museId?: string;
  source: "ai" | "local";
};

const knownIds = new Set(PRODUCTS.map((p) => p.id));
const knownLooks = new Set(LOOKS.map((l) => l.id));

export const findLook = createServerFn({ method: "POST" })
  .validator((input: { prompt: string }) => {
    const prompt = (input.prompt ?? "").trim().slice(0, 280);
    if (!prompt) throw new Error("Describe what you are dressing for.");
    return { prompt };
  })
  .handler(async ({ data }): Promise<StylistResult> => {
    const local = localSearch(data.prompt);
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return { ok: true, ...local, source: "local" };
    }

    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.5",
          max_tokens: 500,
          temperature: 0.4,
          messages: [
            {
              role: "system",
              content: `You are the stylist for AUREL, a quiet-luxury fitting-room atelier. Pick pieces from the catalog only. Return compact JSON: {"title": string, "note": string (1-2 sentences, no emoji), "productIds": string[], "lookId": string | null, "museId": string | null}. Prefer a complete look when it fits. Catalog:\n${catalogDigest()}\nLooks: ${LOOKS.map((l) => `${l.id} (${l.name}; ${l.productIds.join("+")}; muse ${l.museId})`).join(" | ")}`,
            },
            { role: "user", content: data.prompt },
          ],
        }),
      });
      if (!res.ok) return { ok: true, ...local, source: "local" };
      const body = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = body.choices?.[0]?.message?.content ?? "";
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) return { ok: true, ...local, source: "local" };
      const parsed = JSON.parse(match[0]) as {
        title?: string;
        note?: string;
        productIds?: string[];
        lookId?: string | null;
        museId?: string | null;
      };
      const productIds = (parsed.productIds ?? []).filter((id) => knownIds.has(id));
      const lookId =
        parsed.lookId && knownLooks.has(parsed.lookId) ? parsed.lookId : local.lookId;
      return {
        ok: true,
        title: parsed.title?.slice(0, 80) || local.title,
        note: parsed.note?.slice(0, 280) || local.note,
        productIds: productIds.length ? productIds : local.productIds,
        lookId,
        museId: parsed.museId || local.museId,
        source: "ai",
      };
    } catch {
      return { ok: true, ...local, source: "local" };
    }
  });
