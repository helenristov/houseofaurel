import { i as __toESM } from "../_runtime.mjs";
import { _ as wornIds, c as getLook, d as localSearch, h as resolveLook, i as PRODUCTS, l as getMuse, m as missingFromLook, n as LOOKS, o as WARDROBES, r as MUSES, t as CATEGORIES, u as getProduct } from "./catalog-qTLD-f44.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { c as Check, l as Bookmark, s as ImagePlus, u as BookmarkCheck } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { d as cn, f as money, i as Route$2, l as Button, p as priceLabel, u as useAtelier } from "./router-BsZIfgh3.mjs";
import { t as PromptBar } from "./prompt-bar-DTqe2epP.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio-DWuc_MMu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var findLook = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = (input.prompt ?? "").trim().slice(0, 280);
	if (!prompt) throw new Error("Describe what you are dressing for.");
	return { prompt };
}).handler(createSsrRpc("1e6f5238a577ded51a6fe596a5b1406d1a7101e9ea714d7d81cf2d6bd45fc97a"));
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
}).handler(createSsrRpc("6dd0e56e7ba01851ed02ea816075e9a44a9f7cc8833cb0aa2abb8ca2b821be5f"));
var MAX_EDGE = 1600;
function toJpegDataUrl(file) {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			try {
				const edge = Math.max(img.naturalWidth, img.naturalHeight);
				if (!edge) {
					reject(/* @__PURE__ */ new Error("empty"));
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
					reject(/* @__PURE__ */ new Error("canvas"));
					return;
				}
				ctx.drawImage(img, 0, 0, width, height);
				resolve(canvas.toDataURL("image/jpeg", .86));
			} catch (error) {
				reject(error);
			} finally {
				URL.revokeObjectURL(url);
			}
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("decode"));
		};
		img.src = url;
	});
}
/** A displayable URL for a user photo. Prefers a resized JPEG, falls back to the original file. */
async function readMusePhoto(file) {
	try {
		return await toJpegDataUrl(file);
	} catch {
		if (!(file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name)) && file.type) throw new Error("decode");
		return URL.createObjectURL(file);
	}
}
function StudioPage() {
	const { q, look: lookParam, house: houseParam } = Route$2.useSearch();
	const [pending, setPending] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)(null);
	const [title, setTitle] = (0, import_react.useState)(null);
	const [slotFilter, setSlotFilter] = (0, import_react.useState)("all");
	const [house, setHouse] = (0, import_react.useState)(WARDROBES.some((w) => w.id === houseParam) ? houseParam : "chanel");
	const [dressing, setDressing] = (0, import_react.useState)(false);
	const [dressedKey, setDressedKey] = (0, import_react.useState)(null);
	const dressedCache = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const museId = useAtelier((s) => s.museId);
	const slots = useAtelier((s) => s.slots);
	const lookId = useAtelier((s) => s.lookId);
	const lookbook = useAtelier((s) => s.lookbook);
	const applyLook = useAtelier((s) => s.applyLook);
	const setMuse = useAtelier((s) => s.setMuse);
	const drape = useAtelier((s) => s.drape);
	const undrape = useAtelier((s) => s.undrape);
	const addLookToCart = useAtelier((s) => s.addLookToCart);
	const addToCart = useAtelier((s) => s.addToCart);
	const toggleLookbook = useAtelier((s) => s.toggleLookbook);
	const customMuse = useAtelier((s) => s.customMuse);
	const setCustomMuse = useAtelier((s) => s.setCustomMuse);
	const clearCustomMuse = useAtelier((s) => s.clearCustomMuse);
	(0, import_react.useEffect)(() => {
		if (lookParam && getLook(lookParam)) {
			applyLook(lookParam);
			const look = getLook(lookParam);
			setTitle(look?.name ?? null);
			setNote(look?.note ?? null);
			if (look) setHouse(look.wardrobeId);
		}
	}, [lookParam, applyLook]);
	(0, import_react.useEffect)(() => {
		if (!q) return;
		runPrompt(q);
	}, [q]);
	async function runPrompt(prompt) {
		const instant = localSearch(prompt);
		const look = instant.lookId ? getLook(instant.lookId) : void 0;
		if (look) {
			applyLook(look.id);
			setHouse(look.wardrobeId);
		} else instant.productIds.forEach(drape);
		setTitle(instant.title);
		setNote(instant.note);
		setPending(true);
		try {
			const result = await findLook({ data: { prompt } });
			if (result.lookId) {
				applyLook(result.lookId);
				const next = getLook(result.lookId);
				if (next) setHouse(next.wardrobeId);
			} else result.productIds.forEach(drape);
			setTitle(result.title);
			setNote(result.note);
		} catch {
			toast("Couldn’t reach the stylist — showing a floor match.");
		} finally {
			setPending(false);
		}
	}
	const muse = getMuse(museId) ?? MUSES[0];
	const usingYou = museId === "you" && !!customMuse;
	const matched = usingYou ? void 0 : lookId ? getLook(lookId) : resolveLook(slots, museId);
	const worn = wornIds(slots).map(getProduct).filter((p) => !!p);
	const baseImage = usingYou && customMuse ? customMuse.image : muse.image;
	const wornKey = worn.length > 0 ? `${usingYou ? customMuse.id : muse.id}:${worn.map((p) => p.id).slice().sort().join(",")}` : "";
	const dressedImage = wornKey ? dressedCache.current.get(wornKey) : void 0;
	const showingDressed = !!dressedImage && dressedKey === wornKey;
	const viewport = showingDressed ? dressedImage : usingYou ? customMuse.image : matched?.image ?? muse.image;
	async function seeOnYou() {
		if (worn.length === 0 || !wornKey) return;
		if (dressedCache.current.get(wornKey)) {
			setDressedKey(wornKey);
			return;
		}
		setDressing(true);
		try {
			const result = await dressMuse({ data: {
				image: baseImage,
				productIds: worn.map((p) => p.id)
			} });
			if (!result.ok) {
				toast(result.error);
				return;
			}
			dressedCache.current.set(wornKey, result.image);
			setDressedKey(wornKey);
		} finally {
			setDressing(false);
		}
	}
	const figureName = usingYou ? "You" : muse.name;
	const total = worn.reduce((n, p) => n + p.price, 0);
	const missing = matched ? missingFromLook(matched, slots) : [];
	const saved = lookbook.includes(matched?.id ?? "");
	const rack = (0, import_react.useMemo)(() => {
		return (slotFilter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === slotFilter)).filter((p) => p.wardrobeId === house);
	}, [slotFilter, house]);
	const museLooks = LOOKS.filter((l) => l.wardrobeId === house);
	async function onOwnPhoto(event) {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;
		if (!(file.type.startsWith("image/") || file.type === "" || /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name))) {
			toast("Choose a photo — JPG, PNG, or WebP.");
			return;
		}
		if (file.size > 12582912) {
			toast("That photo is over 12 MB. Try a smaller one.");
			return;
		}
		try {
			const image = await readMusePhoto(file);
			setCustomMuse(image);
			setTitle("You");
			setNote("A new muse, from your photo. Pin pieces, then see them on you.");
		} catch {
			toast("Couldn’t read that photo. Try a JPG or PNG.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl px-4 py-8 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-[0.22em] text-muted",
						children: "Studio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl",
						children: "Try it on."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PromptBar, {
							initial: q ?? "",
							pending,
							size: "md",
							onSubmit: runPrompt
						})
					}),
					(title || note) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "drape-in mt-4 rounded-xl border border-border bg-bg-elevated px-4 py-3",
						children: [title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: title
						}), note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: note
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-hidden rounded-2xl bg-secondary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: viewport,
									alt: usingYou ? "You" : matched?.name ?? muse.name,
									className: cn("drape-in aspect-2/3 w-full object-cover sm:aspect-3/4", usingYou && "object-top", dressing && "opacity-60")
								}, showingDressed ? wornKey : usingYou ? customMuse.id : viewport),
								dressing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-fg/80 px-3 py-1 text-sm text-surface",
									children: [
										"Dressing ",
										figureName.toLowerCase(),
										"…"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-fg/55 to-transparent p-4 pt-16 text-surface",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-display text-2xl",
										children: usingYou ? "You" : matched?.name ?? "Mixed look"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-surface/80",
										children: [figureName, usingYou ? showingDressed ? ` · dressed · ${worn.length} pieces` : ` · ${worn.length} pinned` : matched ? ` · ${matched.productIds.length} pieces` : ` · ${worn.length} pinned`]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm tabular-nums",
										children: money(total)
									})]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex gap-2 overflow-x-auto pb-1",
						children: [
							customMuse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMuse("you");
									setTitle("You");
									setNote("Your photo is the muse. Pin pieces and the look is priced on you.");
								},
								className: cn("flex shrink-0 items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors", usingYou ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-fg hover:border-fg/20"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: customMuse.image,
									alt: "",
									className: "size-8 rounded-full object-cover"
								}), "You"]
							}),
							MUSES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMuse(m.id);
									setNote(m.note);
									setTitle(m.name);
								},
								className: cn("flex shrink-0 items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors", m.id === museId && !usingYou ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-fg hover:border-fg/20"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: m.image,
									alt: "",
									className: "size-8 rounded-full object-cover"
								}), m.name]
							}, m.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-dashed border-border bg-surface py-1 pr-3 pl-1 text-sm text-fg transition-colors hover:border-fg/20",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif",
										className: "sr-only",
										onChange: onOwnPhoto
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-flex size-8 items-center justify-center rounded-full bg-secondary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-4" })
									}),
									customMuse ? "Change" : "New muse"
								]
							}),
							customMuse && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									clearCustomMuse();
									const house = getMuse("isla") ?? MUSES[0];
									setNote(house.note);
									setTitle(house.name);
								},
								className: "shrink-0 self-center px-2 text-xs text-muted hover:text-fg",
								children: "Remove"
							})
						]
					}),
					worn.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "w-full",
							disabled: dressing || showingDressed,
							onClick: () => void seeOnYou(),
							children: dressing ? `Dressing ${figureName.toLowerCase()}…` : showingDressed ? `This mix is on ${figureName}` : `See this mix on ${figureName}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-muted",
							children: [
								"One piece per slot. Switch Chanel, Dior, or Saint Laurent to mix houses, then dress ",
								figureName,
								"."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex gap-2 overflow-x-auto",
						children: museLooks.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								applyLook(l.id);
								if (usingYou) {
									setTitle("You");
									setNote(`${l.name}. ${l.note}`);
								} else {
									setTitle(l.name);
									setNote(l.note);
								}
							},
							className: cn("shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors", (usingYou ? lookId === l.id : matched?.id === l.id) ? "border-accent bg-accent text-accent-fg" : "border-border text-muted hover:text-fg"),
							children: l.name
						}, l.id))
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-[0.14em] text-muted",
							children: usingYou ? "On you" : "On the muse"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: [
								"top",
								"bottom",
								"outer",
								"shoes",
								"extra"
							].map((cat) => {
								const product = slots[cat] ? getProduct(slots[cat]) : void 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-3 rounded-xl border border-border bg-surface p-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSlotFilter(cat),
										className: "w-16 shrink-0 text-left text-xs font-medium uppercase tracking-[0.14em] text-muted",
										children: CATEGORIES.find((c) => c.id === cat)?.label ?? cat
									}), product ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: product.image,
											alt: "",
											className: "size-12 rounded-md object-cover"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "truncate text-sm font-medium",
													children: product.name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted",
													children: product.designer
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
													href: product.productUrl,
													target: "_blank",
													rel: "noreferrer",
													className: "text-xs text-muted underline-offset-4 hover:text-fg hover:underline",
													children: ["The original · ", priceLabel(product.price)]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "px-2 text-xs text-muted hover:text-fg",
											onClick: () => undrape(cat),
											children: "Remove"
										})
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setSlotFilter(cat),
										className: "text-sm text-subtle",
										children: ["Pin a ", cat]
									})]
								}, cat);
							})
						}),
						missing.length > 0 && matched && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 rounded-xl border border-border bg-bg-elevated p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-medium uppercase tracking-[0.14em] text-muted",
								children: ["Complete ", matched.name]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-col gap-2",
								children: missing.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: p.image,
											alt: "",
											className: "size-10 rounded-md object-cover"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "flex-1 text-sm",
											children: [p.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-2 tabular-nums text-muted",
												children: money(p.price)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => drape(p.id),
											children: "Pin"
										})
									]
								}, p.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-col gap-2 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								className: "flex-1",
								size: "lg",
								disabled: worn.length === 0,
								onClick: () => {
									if (matched) addLookToCart(matched.id);
									else worn.forEach((p) => addToCart(p.id));
									toast("Look added to bag");
								},
								children: ["Add look · ", money(total)]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "lg",
								variant: "outline",
								className: "sm:w-11 sm:px-0",
								disabled: !matched,
								onClick: () => matched && toggleLookbook(matched.id),
								"aria-label": "Save look",
								children: saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-muted",
							children: "Three pieces from the same look take 8% off. Studio members take 10% and skip shipping."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2 overflow-x-auto",
									children: WARDROBES.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setHouse(w.id),
										className: cn("shrink-0 rounded-full border px-3 py-1.5 text-xs", house === w.id ? "border-accent bg-accent text-accent-fg" : "border-border text-muted"),
										children: w.name
									}, w.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 flex gap-1 overflow-x-auto",
									children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSlotFilter(c.id),
										className: cn("shrink-0 rounded-full px-3 py-1.5 text-xs transition-colors", slotFilter === c.id ? "bg-accent text-accent-fg" : "text-muted hover:text-fg"),
										children: c.label
									}, c.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2",
									children: rack.map((p) => {
										const on = slots[p.category] === p.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: cn("overflow-hidden rounded-xl border transition-colors", on ? "border-accent" : "border-border"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => on ? undrape(p.category) : drape(p.id),
												className: "group w-full text-left",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: p.image,
														alt: "",
														className: "aspect-3/4 w-full object-cover"
													}), on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "absolute top-2 right-2 inline-flex size-6 items-center justify-center rounded-full bg-accent text-accent-fg",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" })
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "px-2.5 pt-2.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "truncate text-sm font-medium",
														children: p.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs tabular-nums text-muted",
														children: priceLabel(p.price)
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: p.productUrl,
												target: "_blank",
												rel: "noreferrer",
												className: "block px-2.5 pt-1 pb-2.5 text-xs underline-offset-4 hover:underline",
												children: "The original"
											})]
										}, p.id);
									})
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-10 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/shop",
					className: "text-sm text-muted hover:text-fg",
					children: "Browse the full rack"
				})
			})
		]
	});
}
//#endregion
export { StudioPage as component };
