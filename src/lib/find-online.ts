import { createServerFn } from "@tanstack/react-start";
import type { Category } from "./catalog";

export type WebPiece = {
  id: string;
  name: string;
  designer: string;
  price: number;
  category: Category;
  fabric: string;
  color: string;
  productUrl: string;
  image: string;
  visual: string;
};

const CATS = new Set<Category>(["dress", "top", "bottom", "outer", "shoes", "extra"]);

function norm(url: string) {
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname.replace(/\/$/, "")}`;
  } catch {
    return "";
  }
}

function looksLikeProduct(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return false;
    const path = u.pathname.toLowerCase();
    if (/\/(search|category|categories|collections|shop|women|men)\/?$/.test(path)) return false;
    return true;
  } catch {
    return false;
  }
}

function collectUrls(output: unknown): string[] {
  if (!Array.isArray(output)) return [];
  const urls: string[] = [];
  for (const block of output) {
    if (!block || typeof block !== "object") continue;
    const action = (block as { action?: { sources?: { url?: string }[] } }).action;
    for (const source of action?.sources ?? []) {
      if (source.url) urls.push(source.url);
    }
  }
  return urls;
}

function messageText(output: unknown) {
  if (!Array.isArray(output)) return "";
  const msg = [...output].reverse().find((block) => block && typeof block === "object" && (block as { type?: string }).type === "message") as
    | { content?: { text?: string }[] }
    | undefined;
  return (msg?.content ?? []).map((part) => part.text ?? "").join("\n");
}

async function pageImage(url: string) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(4000),
      headers: { "User-Agent": "Mozilla/5.0", Accept: "text/html" },
    });
    if (!res.ok) return "";
    const html = (await res.text()).slice(0, 120_000);
    const match =
      html.match(/property=["']og:image(?::secure_url)?["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/content=["']([^"']+)["'][^>]*property=["']og:image(?::secure_url)?["']/i);
    const image = match?.[1]?.replace(/&/g, "&") ?? "";
    if (!image.startsWith("http")) return "";
    return image.startsWith("http://") ? `https://${image.slice(7)}` : image;
  } catch {
    return "";
  }
}

export const searchWeb = createServerFn({ method: "POST" })
  .validator((input: { query?: string }) => {
    const query = (input.query ?? "").trim().slice(0, 160);
    if (query.length < 2) throw new Error("Say what you are looking for.");
    return { query };
  })
  .handler(async ({ data }): Promise<{ ok: true; note: string; items: WebPiece[] } | { ok: false; error: string }> => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "Search isn’t available right now." };

    try {
      const res = await fetch("https://api.x.ai/v1/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.7",
          max_tool_calls: 2,
          input: [
            {
              role: "system",
              content:
                'Find clothes, shoes, bags, or jewelry a shopper can buy right now. Prefer women. Return JSON only, no markdown: {"note":"one sentence","items":[{"name":"","designer":"","price":0,"productUrl":"","category":"dress|top|bottom|outer|shoes|extra","color":"","fabric":"","visual":"one sentence of the silhouette and color"}]}. At most 4 items. Every productUrl must be copied from a search result and must be one product page, never a homepage, search, or category. If the price is unknown use 0.',
            },
            { role: "user", content: data.query },
          ],
          tools: [{ type: "web_search" }],
        }),
      });
      if (!res.ok) return { ok: false, error: "The search didn’t answer." };
      const body = (await res.json()) as { output?: unknown };
      const allowed = new Set(collectUrls(body.output).map(norm).filter(Boolean));
      const text = messageText(body.output);
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) return { ok: false, error: "Nothing shoppable came back. Try a plainer name." };
      const parsed = JSON.parse(match[0]) as {
        note?: string;
        items?: {
          name?: string;
          designer?: string;
          price?: number;
          productUrl?: string;
          category?: string;
          color?: string;
          fabric?: string;
          visual?: string;
        }[];
      };
      const raw = (parsed.items ?? [])
        .map((item) => {
          const productUrl = (item.productUrl ?? "").trim();
          const category = CATS.has(item.category as Category) ? (item.category as Category) : "extra";
          const price = typeof item.price === "number" && item.price > 0 && item.price < 500_000 ? Math.round(item.price) : 0;
          return {
            name: (item.name ?? "").trim().slice(0, 80),
            designer: (item.designer ?? "").trim().slice(0, 40) || "The house",
            price,
            productUrl,
            category,
            color: (item.color ?? "").trim().slice(0, 40) || "—",
            fabric: (item.fabric ?? "").trim().slice(0, 40) || "—",
            visual: (item.visual ?? "").trim().slice(0, 180),
          };
        })
        .filter((item) => item.name && looksLikeProduct(item.productUrl) && allowed.has(norm(item.productUrl)))
        .slice(0, 4);

      if (!raw.length) return { ok: false, error: "No single product page turned up. Try the designer and the piece." };

      const images = await Promise.all(raw.map((item) => pageImage(item.productUrl)));
      const items: WebPiece[] = raw.map((item, i) => ({
        id: `web-${crypto.randomUUID().slice(0, 8)}`,
        ...item,
        image: images[i] ?? "",
      }));

      return {
        ok: true,
        note: (parsed.note ?? "").trim().slice(0, 220) || "Pieces you can buy, from outside the rack.",
        items,
      };
    } catch {
      return { ok: false, error: "Couldn’t reach the search." };
    }
  });
