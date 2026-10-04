import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CATEGORIES, PRODUCTS, WARDROBES, isOutside, type Category } from "@/lib/catalog";
import { cn, priceLabel } from "@/lib/utils";

type ShopSearch = { house?: string };

export const Route = createFileRoute("/shop/")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    house: typeof search.house === "string" ? search.house : undefined,
  }),
  component: ShopPage,
});

function ShopPage() {
  const { house: houseParam } = Route.useSearch();
  const navigate = useNavigate();
  const house = WARDROBES.some((w) => w.id === houseParam) ? houseParam! : "chanel";
  const wardrobe = WARDROBES.find((w) => w.id === house) ?? WARDROBES[0];
  const [filter, setFilter] = useState<Category | "all">("all");
  const items = PRODUCTS.filter(
    (p) => p.wardrobeId === house && (filter === "all" || p.category === filter),
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Wardrobes</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
        {wardrobe.name}
      </h1>
      <p className="mt-3 max-w-lg text-muted">
        {wardrobe.note}{" "}
        {house === "amulets"
          ? "These are the house’s own. They stay in the bag."
          : "Photographs are studio stand-ins. Each link opens that piece on the house site."}
      </p>
      <div className="mt-6 flex gap-2 overflow-x-auto">
        {WARDROBES.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => navigate({ to: "/shop", search: { house: w.id } })}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm",
              w.id === house ? "border-accent bg-accent text-accent-fg" : "border-border text-muted",
            )}
          >
            {w.name}
          </button>
        ))}
        {house !== "amulets" && (
        <a
          href={wardrobe.site}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 self-center text-sm text-muted underline-offset-4 hover:underline"
        >
          {wardrobe.name} site
        </a>
        )}
      </div>

      <div className="mt-8 flex gap-1 overflow-x-auto">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
              filter === c.id ? "bg-accent text-accent-fg" : "text-muted hover:text-fg",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <div key={p.id}>
            <Link to="/shop/$id" params={{ id: p.id }} className="group block">
              <div className="relative overflow-hidden rounded-xl bg-secondary">
                <img
                  src={p.image}
                  alt={p.name}
                  className="aspect-3/4 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {!isOutside(p.productUrl) && (
                  <span className="absolute top-2 left-2 rounded-full bg-surface/90 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-fg">
                    Virtual design
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm font-medium">{p.name}</p>
              <p className="text-sm text-muted">{p.designer} · {p.color}</p>
              <p className="mt-1 text-sm tabular-nums">{priceLabel(p.price)}</p>
            </Link>
            {isOutside(p.productUrl) && (
            <a
              href={p.productUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-xs underline-offset-4 hover:underline"
            >
              The original
            </a>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
