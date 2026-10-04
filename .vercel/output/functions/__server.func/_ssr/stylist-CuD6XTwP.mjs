import { d as localSearch, i as PRODUCTS, n as LOOKS, s as catalogDigest } from "./catalog-qTLD-f44.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stylist-CuD6XTwP.js
var knownIds = new Set(PRODUCTS.map((p) => p.id));
var knownLooks = new Set(LOOKS.map((l) => l.id));
var findLook_createServerFn_handler = createServerRpc({
	id: "1e6f5238a577ded51a6fe596a5b1406d1a7101e9ea714d7d81cf2d6bd45fc97a",
	name: "findLook",
	filename: "src/lib/stylist.ts"
}, (opts) => findLook.__executeServer(opts));
var findLook = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = (input.prompt ?? "").trim().slice(0, 280);
	if (!prompt) throw new Error("Describe what you are dressing for.");
	return { prompt };
}).handler(findLook_createServerFn_handler, async ({ data }) => {
	const local = localSearch(data.prompt);
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: true,
		...local,
		source: "local"
	};
	try {
		const res = await fetch("https://api.x.ai/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model: "grok-4.5",
				max_tokens: 500,
				temperature: .4,
				messages: [{
					role: "system",
					content: `You are the stylist for AUREL, a quiet-luxury fitting-room atelier. Pick pieces from the catalog only. Return compact JSON: {"title": string, "note": string (1-2 sentences, no emoji), "productIds": string[], "lookId": string | null, "museId": string | null}. Prefer a complete look when it fits. Catalog:\n${catalogDigest()}\nLooks: ${LOOKS.map((l) => `${l.id} (${l.name}; ${l.productIds.join("+")}; muse ${l.museId})`).join(" | ")}`
				}, {
					role: "user",
					content: data.prompt
				}]
			})
		});
		if (!res.ok) return {
			ok: true,
			...local,
			source: "local"
		};
		const match = ((await res.json()).choices?.[0]?.message?.content ?? "").match(/\{[\s\S]*\}/);
		if (!match) return {
			ok: true,
			...local,
			source: "local"
		};
		const parsed = JSON.parse(match[0]);
		const productIds = (parsed.productIds ?? []).filter((id) => knownIds.has(id));
		const lookId = parsed.lookId && knownLooks.has(parsed.lookId) ? parsed.lookId : local.lookId;
		return {
			ok: true,
			title: parsed.title?.slice(0, 80) || local.title,
			note: parsed.note?.slice(0, 280) || local.note,
			productIds: productIds.length ? productIds : local.productIds,
			lookId,
			museId: parsed.museId || local.museId,
			source: "ai"
		};
	} catch {
		return {
			ok: true,
			...local,
			source: "local"
		};
	}
});
//#endregion
export { findLook_createServerFn_handler };
