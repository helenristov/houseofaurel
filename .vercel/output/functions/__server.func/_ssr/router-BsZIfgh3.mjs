import { i as __toESM } from "../_runtime.mjs";
import { c as getLook, g as slotsFromLook, n as LOOKS, u as getProduct } from "./catalog-qTLD-f44.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as Minus, i as Plus, n as TriangleAlert, r as ShoppingBag, t as X } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { a as DialogPortal, i as DialogOverlay, n as DialogClose, o as DialogTitle, r as DialogContent, s as Slot, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-D8fBG4jf.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function money(centsOrDollars) {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(centsOrDollars);
}
function priceLabel(price) {
	return price > 0 ? money(price) : "At the house";
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-BsZIfgh3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var firstLook = LOOKS[0];
var useAtelier = create()(persist((set, get) => ({
	museId: firstLook.museId,
	slots: slotsFromLook(firstLook),
	lookId: firstLook.id,
	sizeByProduct: {},
	cart: [],
	member: false,
	stylistNote: false,
	lookbook: [],
	cartOpen: false,
	customMuse: null,
	setMuse: (id) => {
		if (id === "you") {
			if (get().customMuse) set({ museId: "you" });
			return;
		}
		const look = LOOKS.find((l) => l.museId === id);
		if (look) set({
			museId: id,
			lookId: look.id,
			slots: slotsFromLook(look)
		});
		else set({
			museId: id,
			slots: {},
			lookId: void 0
		});
	},
	setCustomMuse: (image) => set({
		customMuse: {
			id: crypto.randomUUID(),
			image
		},
		museId: "you",
		lookId: void 0
	}),
	clearCustomMuse: () => {
		const fallback = LOOKS.find((l) => l.museId === "isla") ?? LOOKS[0];
		set({
			customMuse: null,
			museId: fallback.museId,
			lookId: fallback.id,
			slots: slotsFromLook(fallback)
		});
	},
	drape: (productId) => {
		const product = getProduct(productId);
		if (!product) return;
		const slots = {
			...get().slots,
			[product.category]: product.id
		};
		if (get().museId === "you" && get().customMuse) {
			set({
				slots,
				lookId: void 0
			});
			return;
		}
		const look = LOOKS.find((l) => l.productIds.includes(productId) && l.museId === product.museId) ?? LOOKS.find((l) => l.productIds.includes(productId));
		set({
			slots,
			museId: look?.museId ?? product.museId,
			lookId: look?.id
		});
	},
	undrape: (category) => {
		const slots = { ...get().slots };
		delete slots[category];
		set({
			slots,
			lookId: void 0
		});
	},
	applyLook: (lookId) => {
		const look = getLook(lookId);
		if (!look) return;
		if (get().museId === "you" && get().customMuse) {
			set({
				lookId: look.id,
				slots: slotsFromLook(look)
			});
			return;
		}
		set({
			lookId: look.id,
			museId: look.museId,
			slots: slotsFromLook(look)
		});
	},
	setSize: (productId, size) => set({ sizeByProduct: {
		...get().sizeByProduct,
		[productId]: size
	} }),
	addToCart: (productId, size) => {
		const product = getProduct(productId);
		if (!product) return;
		const chosen = size ?? get().sizeByProduct[productId] ?? product.sizes[Math.min(2, product.sizes.length - 1)];
		const cart = [...get().cart];
		const idx = cart.findIndex((l) => l.productId === productId && l.size === chosen);
		if (idx >= 0) cart[idx] = {
			...cart[idx],
			qty: cart[idx].qty + 1
		};
		else cart.push({
			productId,
			size: chosen,
			qty: 1
		});
		set({
			cart,
			cartOpen: true,
			sizeByProduct: {
				...get().sizeByProduct,
				[productId]: chosen
			}
		});
	},
	addLookToCart: (lookId) => {
		const look = getLook(lookId);
		if (!look) return;
		let cart = [...get().cart];
		const sizes = { ...get().sizeByProduct };
		for (const id of look.productIds) {
			const product = getProduct(id);
			if (!product) continue;
			const chosen = sizes[id] ?? product.sizes[Math.min(2, product.sizes.length - 1)];
			sizes[id] = chosen;
			const idx = cart.findIndex((l) => l.productId === id && l.size === chosen);
			if (idx >= 0) cart[idx] = {
				...cart[idx],
				qty: cart[idx].qty + 1
			};
			else cart.push({
				productId: id,
				size: chosen,
				qty: 1
			});
		}
		set({
			cart,
			sizeByProduct: sizes,
			cartOpen: true
		});
	},
	setQty: (productId, size, qty) => {
		if (qty <= 0) {
			set({ cart: get().cart.filter((l) => !(l.productId === productId && l.size === size)) });
			return;
		}
		set({ cart: get().cart.map((l) => l.productId === productId && l.size === size ? {
			...l,
			qty
		} : l) });
	},
	removeLine: (productId, size) => set({ cart: get().cart.filter((l) => !(l.productId === productId && l.size === size)) }),
	toggleMember: () => set({ member: !get().member }),
	toggleStylist: () => set({ stylistNote: !get().stylistNote }),
	toggleLookbook: (lookId) => {
		set({ lookbook: get().lookbook.includes(lookId) ? get().lookbook.filter((id) => id !== lookId) : [...get().lookbook, lookId] });
	},
	setCartOpen: (open) => set({ cartOpen: open }),
	placeOrder: (info) => {
		const id = `AU-${Date.now().toString(36).toUpperCase()}`;
		set({
			lastOrder: {
				...info,
				id,
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			},
			cart: [],
			stylistNote: false,
			cartOpen: false
		});
		return id;
	},
	clearCart: () => set({
		cart: [],
		stylistNote: false
	})
}), {
	name: "aurel-atelier",
	partialize: (s) => ({
		sizeByProduct: s.sizeByProduct,
		cart: s.cart,
		member: s.member,
		stylistNote: s.stylistNote,
		lookbook: s.lookbook,
		lastOrder: s.lastOrder
	})
}));
var Sheet = Dialog;
function SheetContent({ className, children, side = "right", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-fg/30 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: cn("fixed z-50 flex h-full w-full max-w-md flex-col bg-surface text-fg shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-150 data-[state=open]:duration-250", side === "right" ? "inset-y-0 right-0 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right" : "inset-y-0 left-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
			className: "absolute top-4 right-4 rounded-sm p-2 text-muted transition-opacity hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/30",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function SheetHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("border-b border-border px-6 py-5 pr-12", className),
		...props
	});
}
function SheetTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
		className: cn("font-display text-2xl font-medium tracking-tight", className),
		...props
	});
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[opacity,transform,background-color,color,border-color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:not-disabled:scale-[0.98]", {
	variants: {
		variant: {
			default: "bg-accent text-accent-fg hover:opacity-90",
			outline: "border border-border bg-transparent text-fg hover:bg-secondary",
			ghost: "text-fg hover:bg-secondary",
			secondary: "bg-secondary text-fg hover:bg-border",
			link: "text-fg underline-offset-4 hover:underline"
		},
		size: {
			default: "h-11 px-5",
			sm: "h-9 px-3 text-xs",
			lg: "h-12 px-6",
			icon: "size-11"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
function Separator({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("h-px w-full bg-border", className),
		role: "separator",
		...props
	});
}
var TAX_RATE = .085;
var MIN_MULTIPLE = 1.55;
function floorPrice(product) {
	return Math.ceil(product.cost * MIN_MULTIPLE);
}
function bundleLookId(lines) {
	const ids = new Set(lines.map((l) => l.productId));
	let best;
	for (const look of LOOKS) {
		const hits = look.productIds.filter((id) => ids.has(id)).length;
		if (hits >= 3 && (!best || hits > best.hits)) best = {
			id: look.id,
			hits
		};
	}
	return best?.id;
}
function linePrice(product, opts) {
	if (product.productUrl) return product.price;
	let price = product.price;
	if (opts.bundled) price = Math.round(price * .92);
	if (opts.member) price = Math.round(price * .9);
	return Math.max(price, floorPrice(product));
}
function completeLookHint(lines) {
	const ids = new Set(lines.map((l) => l.productId));
	let best;
	for (const look of LOOKS) {
		const hits = look.productIds.filter((id) => ids.has(id)).length;
		if (hits === 0 || hits === look.productIds.length) continue;
		if (hits >= 2 || hits === 1 && look.productIds.length <= 3) {
			const missing = look.productIds.filter((id) => !ids.has(id)).map(getProduct).filter((p) => !!p);
			if (!best || hits > best.hits) best = {
				lookId: look.id,
				name: look.name,
				missing,
				hits
			};
		}
	}
	return best;
}
function totals(lines, opts) {
	const bundleId = bundleLookId(lines);
	const bundleSet = bundleId ? new Set(LOOKS.find((l) => l.id === bundleId)?.productIds ?? []) : /* @__PURE__ */ new Set();
	let retail = 0;
	let apparel = 0;
	let saved = 0;
	for (const line of lines) {
		const product = getProduct(line.productId);
		if (!product) continue;
		const bundled = bundleSet.has(product.id);
		const paid = linePrice(product, {
			member: opts.member,
			bundled
		});
		retail += product.price * line.qty;
		apparel += paid * line.qty;
		saved += (product.price - paid) * line.qty;
	}
	const handedOff = lines.length > 0 && lines.every((line) => Boolean(getProduct(line.productId)?.productUrl));
	const memberFee = handedOff ? 0 : opts.member ? 18 : 0;
	const stylist = handedOff ? 0 : opts.stylistNote ? 12 : 0;
	const ship = handedOff ? 0 : apparel >= 180 || opts.member ? 0 : lines.length ? 14 : 0;
	const taxable = handedOff ? 0 : apparel + memberFee + stylist + ship;
	const tax = Math.round(taxable * TAX_RATE);
	const total = handedOff ? retail : taxable + tax;
	const shipRemain = handedOff ? 0 : Math.max(0, 180 - apparel);
	return {
		retail,
		apparel: handedOff ? retail : apparel,
		saved: handedOff ? 0 : saved,
		memberFee,
		stylist,
		ship,
		tax,
		total,
		bundleId: handedOff ? void 0 : bundleId,
		shipRemain,
		handedOff,
		itemCount: lines.reduce((n, l) => n + l.qty, 0)
	};
}
function CartSheet({ open, onOpenChange }) {
	const cart = useAtelier((s) => s.cart);
	const member = useAtelier((s) => s.member);
	const stylistNote = useAtelier((s) => s.stylistNote);
	const setQty = useAtelier((s) => s.setQty);
	const removeLine = useAtelier((s) => s.removeLine);
	const toggleMember = useAtelier((s) => s.toggleMember);
	const toggleStylist = useAtelier((s) => s.toggleStylist);
	const addToCart = useAtelier((s) => s.addToCart);
	const setCartOpen = useAtelier((s) => s.setCartOpen);
	const t = totals(cart, {
		member,
		stylistNote
	});
	const hint = completeLookHint(cart);
	const bundleLook = t.bundleId ? getLook(t.bundleId) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Bag" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: t.itemCount ? `${t.itemCount} piece${t.itemCount === 1 ? "" : "s"}` : "Empty"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto px-6 py-5",
				children: [
					cart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Nothing in the bag yet. Find a look in the studio and add it here."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-4",
						children: cart.map((line) => {
							const product = getProduct(line.productId);
							if (!product) return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: product.image,
									alt: "",
									className: "size-20 rounded-md object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: product.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted",
											children: [
												product.designer,
												" · ",
												line.size
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm tabular-nums",
											children: money(product.price)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "inline-flex size-8 items-center justify-center rounded-md border border-border",
												onClick: () => setQty(line.productId, line.size, line.qty - 1),
												"aria-label": "Decrease quantity",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-3" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-4 text-center text-sm tabular-nums",
												children: line.qty
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "inline-flex size-8 items-center justify-center rounded-md border border-border",
												onClick: () => setQty(line.productId, line.size, line.qty + 1),
												"aria-label": "Increase quantity",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: product.productUrl,
												target: "_blank",
												rel: "noreferrer",
												className: "text-xs text-fg underline-offset-4 hover:underline",
												children: "Buy at Chanel"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "ml-auto text-muted hover:text-fg",
												onClick: () => removeLine(line.productId, line.size),
												"aria-label": "Remove",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
											})
										]
									})]
								})]
							}, `${line.productId}-${line.size}`);
						})
					}),
					hint && hint.missing[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-xl border border-border bg-bg-elevated p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium uppercase tracking-[0.14em] text-muted",
								children: "Complete the look"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm",
								children: [
									hint.name,
									" still wants ",
									hint.missing[0].name,
									"."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								className: "mt-3",
								onClick: () => addToCart(hint.missing[0].id),
								children: ["Add · ", money(hint.missing[0].price)]
							})
						]
					}),
					cart.length > 0 && !t.handedOff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: toggleMember,
							className: "flex w-full items-start gap-3 rounded-xl border border-border bg-bg-elevated p-4 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mt-0.5 size-4 shrink-0 rounded-sm border ${member ? "border-accent bg-accent" : "border-border bg-surface"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-medium",
								children: "Studio membership"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-0.5 block text-xs text-muted",
								children: [money(18), " · 10% off this bag, free shipping always."]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: toggleStylist,
							className: "flex w-full items-start gap-3 rounded-xl border border-border bg-bg-elevated p-4 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mt-0.5 size-4 shrink-0 rounded-sm border ${stylistNote ? "border-accent bg-accent" : "border-border bg-surface"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-medium",
								children: "Fit note"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-0.5 block text-xs text-muted",
								children: [money(12), " · a short note on hem, size, and how to wear it."]
							})] })]
						})]
					})
				]
			}),
			cart.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-border px-6 py-5",
				children: t.handedOff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "Suggested retail"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: money(t.retail)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-muted",
						children: "Chanel sets the price and takes the order. AUREL only keeps the look."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-4 w-full",
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/checkout",
							onClick: () => setCartOpen(false),
							children: "Open at Chanel"
						})
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					!member && t.shipRemain > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-3 text-xs text-muted",
						children: [
							money(t.shipRemain),
							" to free shipping",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1.5 block h-1 overflow-hidden rounded-full bg-secondary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block h-full bg-accent",
									style: { width: `${Math.min(100, t.apparel / 180 * 100)}%` }
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "space-y-1 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted",
									children: "Subtotal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "tabular-nums",
									children: money(t.retail)
								})]
							}),
							t.saved > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", { children: [bundleLook ? `${bundleLook.name} look` : "Studio", member ? " + member" : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
									className: "tabular-nums",
									children: ["−", money(t.saved)]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted",
									children: "Shipping"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "tabular-nums",
									children: t.ship ? money(t.ship) : "Free"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, { className: "my-3" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total due at checkout" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: money(t.apparel + t.memberFee + t.stylist + t.ship)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-4 w-full",
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/checkout",
							onClick: () => setCartOpen(false),
							children: "Checkout"
						})
					})
				] })
			})
		] })
	});
}
function Mark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 32 32",
		"aria-hidden": true,
		className: cn("size-9 shrink-0", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				width: "32",
				height: "32",
				fill: "var(--color-accent)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "none",
				stroke: "var(--color-accent-fg)",
				strokeWidth: "2.6",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.6 26.4C6.4 19.2 9.2 11.2 16 5.6" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M16 5.6c6.8 5.6 9.6 13.6 8.4 20.8" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.6 26.4c-1.7.7-2.8-.6-2.1-1.8" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M24.4 26.4c1.7.7 2.8-.6 2.1-1.8" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M11 17.7c3.3-1.5 6.7-1.5 10 .2" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "var(--color-accent-fg)",
				d: "M20.4 17.2c3.2-2 5.4.4 3.6 2.8-1.6-.8-3-1.6-3.6-2.8z"
			})
		]
	});
}
function Wordmark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("font-display text-lg font-medium uppercase tracking-[0.22em]", className),
		children: "Aurel"
	});
}
var NAV = [
	{
		to: "/",
		label: "Atelier"
	},
	{
		to: "/studio",
		label: "Studio"
	},
	{
		to: "/shop",
		label: "Shop"
	}
];
function Header() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const count = useAtelier((s) => s.cart.reduce((n, l) => n + l.qty, 0));
	const open = useAtelier((s) => s.cartOpen);
	const setCartOpen = useAtelier((s) => s.setCartOpen);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-40 border-b border-border/80 bg-bg/90 backdrop-blur-md",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "flex items-center gap-2.5 text-fg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, { className: "text-sm sm:text-base" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex items-center gap-1 sm:gap-2",
				children: [NAV.map((item) => {
					const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: item.to,
						className: cn("rounded-md px-3 py-2 text-sm transition-colors duration-150", active ? "text-fg" : "text-muted hover:text-fg"),
						children: item.label
					}, item.to);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setCartOpen(true),
					className: "relative ml-1 inline-flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:bg-secondary",
					"aria-label": "Open bag",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "size-5" }), count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute top-1.5 right-1.5 flex min-w-4 justify-center rounded-full bg-accent px-1 text-xs leading-4 font-medium text-accent-fg tabular-nums",
						children: count
					})]
				})]
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartSheet, {
		open,
		onOpenChange: setCartOpen
	})] });
}
var styles_default = "/assets/styles-Ce-e9S7p.css";
var APP_NAME = "AUREL";
var Route$5 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#f3eee6"
			},
			{
				name: "description",
				content: "Come in. The night is not dressed yet. Borrow a skirt from one house and the shoes from another."
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Outfit:wght@300;400;500;600&display=swap"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		suppressHydrationWarning: true,
		className: "antialiased",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "min-h-dvh bg-bg font-sans text-fg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
						position: "bottom-center",
						toastOptions: { className: "font-sans" }
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	})
});
var $$splitComponentImporter$4 = () => import("./routes-De7poFm0.mjs");
var Route$4 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./checkout-BNgp7NOu.mjs");
var Route$3 = createFileRoute("/checkout")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./studio-DWuc_MMu.mjs");
var Route$2 = createFileRoute("/studio")({
	validateSearch: (search) => ({
		q: typeof search.q === "string" ? search.q : void 0,
		look: typeof search.look === "string" ? search.look : void 0,
		house: typeof search.house === "string" ? search.house : void 0
	}),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./shop.index-J_5aBYXZ.mjs");
var Route$1 = createFileRoute("/shop/")({
	validateSearch: (search) => ({ house: typeof search.house === "string" ? search.house : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./shop._id-BAgezggm.mjs");
var Route = createFileRoute("/shop/$id")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$4.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$5
});
var CheckoutRoute = Route$3.update({
	id: "/checkout",
	path: "/checkout",
	getParentRoute: () => Route$5
});
var StudioRoute = Route$2.update({
	id: "/studio",
	path: "/studio",
	getParentRoute: () => Route$5
});
var ShopIndexRoute = Route$1.update({
	id: "/shop/",
	path: "/shop/",
	getParentRoute: () => Route$5
});
var rootRouteChildren = {
	IndexRoute,
	CheckoutRoute,
	StudioRoute,
	ShopIdRoute: Route.update({
		id: "/shop/$id",
		path: "/shop/$id",
		getParentRoute: () => Route$5
	}),
	ShopIndexRoute
};
var routeTree = Route$5._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { Mark as a, Separator as c, cn as d, money as f, Route$2 as i, Button as l, Route as n, Wordmark as o, priceLabel as p, Route$1 as r, totals as s, router_exports as t, useAtelier as u };
