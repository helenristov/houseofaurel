import { i as PRODUCTS, p as looksForProduct, u as getProduct } from "./catalog-qTLD-f44.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { d as cn, f as money, l as Button, n as Route, p as priceLabel, u as useAtelier } from "./router-BsZIfgh3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shop._id-BAgezggm.js
var import_jsx_runtime = require_jsx_runtime();
function ProductPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const product = getProduct(id);
	const size = useAtelier((s) => product ? s.sizeByProduct[product.id] : void 0);
	const setSize = useAtelier((s) => s.setSize);
	const addToCart = useAtelier((s) => s.addToCart);
	const drape = useAtelier((s) => s.drape);
	const applyLook = useAtelier((s) => s.applyLook);
	const customMuse = useAtelier((s) => s.customMuse);
	const museId = useAtelier((s) => s.museId);
	if (!product) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-xl px-4 py-20 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl",
			children: "That piece has left the rack."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/shop",
			className: "mt-4 inline-block text-sm text-muted hover:text-fg",
			children: "Back to shop"
		})]
	});
	const chosen = size ?? product.sizes[Math.min(2, product.sizes.length - 1)];
	const looks = looksForProduct(product.id);
	const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/shop",
				className: "text-xs uppercase tracking-[0.14em] text-muted hover:text-fg",
				children: "Shop"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-10 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-2xl bg-secondary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: product.image,
						alt: product.name,
						className: "aspect-3/4 w-full object-cover"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-medium uppercase tracking-[0.18em] text-muted",
						children: [
							product.designer,
							" · ",
							product.category
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl",
						children: product.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-lg tabular-nums",
						children: priceLabel(product.price)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted",
						children: "Suggested retail, as listed by Chanel."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-md text-sm leading-relaxed text-muted",
						children: product.description
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-[0.14em] text-muted",
							children: "Size"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: product.sizes.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSize(product.id, s),
								className: cn("h-11 min-w-11 rounded-md border px-3 text-sm tabular-nums transition-colors", chosen === s ? "border-accent bg-accent text-accent-fg" : "border-border hover:border-fg/30"),
								children: s
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-col gap-2 sm:flex-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "lg",
							className: "flex-1",
							onClick: () => {
								addToCart(product.id, chosen);
								toast(`${product.name} added to the bag`);
							},
							children: "Add to bag"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "lg",
							variant: "outline",
							className: "flex-1",
							onClick: () => {
								drape(product.id);
								navigate({ to: "/studio" });
							},
							children: ["Try on ", museId === "you" && customMuse ? "you" : "a muse"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: product.productUrl,
						target: "_blank",
						rel: "noreferrer",
						className: "mt-3 inline-block text-sm text-fg underline-offset-4 hover:underline",
						children: [
							"Buy at ",
							product.designer,
							" · ",
							priceLabel(product.price)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs text-muted",
						children: "AUREL does not sell this piece. The bag keeps the look. Buying happens on chanel.com."
					}),
					looks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-[0.14em] text-muted",
							children: "Worn in"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid grid-cols-2 gap-3",
							children: looks.map((look) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "text-left",
								onClick: () => {
									applyLook(look.id);
									navigate({
										to: "/studio",
										search: { look: look.id }
									});
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: look.image,
										alt: look.name,
										className: "aspect-3/4 rounded-lg object-cover"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm font-medium",
										children: look.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted",
										children: "Try the look"
									})
								]
							}, look.id))
						})]
					})
				] })]
			}),
			related.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-16",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl font-medium",
					children: "Also on the rack"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4",
					children: related.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/shop/$id",
						params: { id: p.id },
						className: "group block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p.image,
								alt: p.name,
								className: "aspect-3/4 rounded-lg object-cover"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-medium",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm tabular-nums text-muted",
								children: money(p.price)
							})
						]
					}, p.id))
				})]
			})
		]
	});
}
//#endregion
export { ProductPage as component };
