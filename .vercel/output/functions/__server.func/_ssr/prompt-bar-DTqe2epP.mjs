import { i as __toESM } from "../_runtime.mjs";
import { a as SUGGESTIONS } from "./catalog-qTLD-f44.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { d as ArrowRight, o as LoaderCircle } from "../_libs/lucide-react.mjs";
import { d as cn, l as Button } from "./router-BsZIfgh3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/prompt-bar-DTqe2epP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PromptBar({ initial = "", pending = false, size = "lg", onSubmit }) {
	const [value, setValue] = (0, import_react.useState)(initial);
	function submit(next) {
		const prompt = (next ?? value).trim();
		if (!prompt || pending) return;
		setValue(prompt);
		onSubmit(prompt);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: cn("flex items-stretch gap-2 rounded-xl border border-border bg-surface p-1.5 shadow-[0_1px_0_rgb(28_25_21_/_0.04)]", size === "lg" && "sm:p-2"),
			onSubmit: (e) => {
				e.preventDefault();
				submit();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "sr-only",
					htmlFor: "drape-prompt",
					children: "What are you dressing for"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "drape-prompt",
					value,
					onChange: (e) => setValue(e.target.value),
					placeholder: "What are you dressing for?",
					className: cn("min-w-0 flex-1 bg-transparent px-3 text-fg outline-none placeholder:text-subtle", size === "lg" ? "h-12 text-base sm:h-14 sm:text-lg" : "h-11 text-sm"),
					maxLength: 280,
					autoComplete: "off"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					size: size === "lg" ? "lg" : "default",
					disabled: pending,
					className: "shrink-0",
					children: [pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : "Find", !pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => submit(s),
				className: "rounded-full border border-border bg-bg-elevated px-3 py-1.5 text-xs text-muted transition-colors duration-150 hover:border-fg/20 hover:text-fg",
				children: s
			}, s))
		})]
	});
}
//#endregion
export { PromptBar as t };
