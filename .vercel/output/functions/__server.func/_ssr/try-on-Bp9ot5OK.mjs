import { u as getProduct } from "./catalog-qTLD-f44.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
//#region node_modules/.nitro/vite/services/ssr/assets/try-on-Bp9ot5OK.js
var ORDER = [
	"outer",
	"top",
	"bottom",
	"shoes",
	"extra"
];
function outfitLines(productIds) {
	return productIds.map(getProduct).filter((p) => !!p).sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category)).map((p) => `${p.category}: ${p.name}, ${p.color} ${p.fabric}`).join("\n");
}
function imageFromBody(body) {
	if (!body || typeof body !== "object") return;
	const record = body;
	if (typeof record.url === "string") return record.url;
	const data = record.data;
	if (Array.isArray(data) && data[0] && typeof data[0] === "object") {
		const first = data[0];
		if (typeof first.url === "string") return first.url;
		if (typeof first.b64_json === "string") return `data:image/jpeg;base64,${first.b64_json}`;
	}
}
var dressMuse_createServerFn_handler = createServerRpc({
	id: "6dd0e56e7ba01851ed02ea816075e9a44a9f7cc8833cb0aa2abb8ca2b821be5f",
	name: "dressMuse",
	filename: "src/lib/try-on.ts"
}, (opts) => dressMuse.__executeServer(opts));
var dressMuse = createServerFn({ method: "POST" }).validator((input) => {
	const image = (input.image ?? "").trim();
	const localMuse = image.match(/^\/images\/muses\/([a-z0-9-]+)\.jpg$/);
	if (!image.startsWith("data:image/") && !localMuse) throw new Error("That photo can’t be dressed.");
	if (image.startsWith("data:image/") && image.length > 28e5) throw new Error("That photo is too large. Try a smaller one.");
	const productIds = [...new Set(input.productIds ?? [])].filter((id) => getProduct(id)).slice(0, 6);
	if (productIds.length === 0) throw new Error("Pin a piece first.");
	return {
		image,
		productIds
	};
}).handler(dressMuse_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "Try-on isn’t available right now."
	};
	const prompt = [
		"Virtual fitting. Edit only the clothing and accessories.",
		"Keep the same person, face, hair, skin, body, pose, framing, and background.",
		"Dress them in these pieces, fitted naturally. No extra people, no text, no logos, no monograms:",
		outfitLines(data.productIds)
	].join("\n");
	let imageUrl = data.image;
	if (!imageUrl.startsWith("data:")) {
		const name = imageUrl.slice(14);
		imageUrl = `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "public/images/muses", name))).toString("base64")}`;
	}
	try {
		const res = await fetch("https://api.x.ai/v1/images/edits", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model: "grok-imagine-image-2.0",
				prompt,
				image: {
					url: imageUrl,
					type: "image_url"
				}
			})
		});
		const body = await res.json().catch(() => null);
		if (!res.ok) return {
			ok: false,
			error: body && typeof body === "object" && "error" in body ? JSON.stringify(body.error).slice(0, 180) : `Try-on failed (${res.status}).`
		};
		const image = imageFromBody(body);
		if (!image) return {
			ok: false,
			error: "Try-on returned no image."
		};
		return {
			ok: true,
			image
		};
	} catch {
		return {
			ok: false,
			error: "Couldn’t reach the fitting room."
		};
	}
});
//#endregion
export { dressMuse_createServerFn_handler };
