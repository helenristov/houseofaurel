import { i as __toESM } from "../_runtime.mjs";
import { i as PRODUCTS, o as WARDROBES, t as CATEGORIES } from "./catalog-qTLD-f44.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { d as cn, p as priceLabel, r as Route$1 } from "./router-BsZIfgh3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shop.index-J_5aBYXZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ShopPage() {
	const { house: houseParam } = Route$1.useSearch();
	const navigate = useNavigate();
	const house = WARDROBES.some((w) => w.id === houseParam) ? houseParam : "chanel";
	const wardrobe = WARDROBES.find((w) => w.id === house) ?? WARDROBES[0];
	const [filter, setFilter] = (0, import_react.useState)("all");
	const items = PRODUCTS.filter((p) => p.wardrobeId === house && (filter === "all" || p.category === filter));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium uppercase tracking-[0.22em] text-muted",
				children: "Wardrobes"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl",
				children: wardrobe.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 max-w-lg text-muted",
				children: [wardrobe.note, " Photographs are studio stand-ins. Each link opens that piece on the house site."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex gap-2 overflow-x-auto",
				children: [WARDROBES.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigate({
						to: "/shop",
						search: { house: w.id }
					}),
					className: cn("shrink-0 rounded-full border px-4 py-2 text-sm", w.id === house ? "border-accent bg-accent text-accent-fg" : "border-border text-muted"),
					children: w.name
				}, w.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: wardrobe.site,
					target: "_blank",
					rel: "noreferrer",
					className: "shrink-0 self-center text-sm text-muted underline-offset-4 hover:underline",
					children: [wardrobe.name, " site"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 flex gap-1 overflow-x-auto",
				children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(c.id),
					className: cn("shrink-0 rounded-full px-4 py-2 text-sm transition-colors", filter === c.id ? "bg-accent text-accent-fg" : "text-muted hover:text-fg"),
					children: c.label
				}, c.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4",
				children: items.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/shop/$id",
					params: { id: p.id },
					className: "group block",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-hidden rounded-xl bg-secondary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p.image,
								alt: p.name,
								className: "aspect-3/4 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-medium",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								p.designer,
								" · ",
								p.color
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm tabular-nums",
							children: priceLabel(p.price)
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: p.productUrl,
					target: "_blank",
					rel: "noreferrer",
					className: "mt-1 inline-block text-xs underline-offset-4 hover:underline",
					children: "The original"
				})] }, p.id))
			})
		]
	});
}
//#endregion
export { ShopPage as component };
