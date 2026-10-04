import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getProduct, looksForProduct, PRODUCTS } from "@/lib/catalog";
import { useAtelier } from "@/lib/store";
import { cn, money, priceLabel } from "@/lib/utils";

export const Route = createFileRoute("/shop/$id")({ component: ProductPage });

function ProductPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const product = getProduct(id);
  const size = useAtelier((s) => (product ? s.sizeByProduct[product.id] : undefined));
  const setSize = useAtelier((s) => s.setSize);
  const addToCart = useAtelier((s) => s.addToCart);
  const drape = useAtelier((s) => s.drape);
  const applyLook = useAtelier((s) => s.applyLook);
  const customMuse = useAtelier((s) => s.customMuse);
  const museId = useAtelier((s) => s.museId);

  if (!product) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">That piece has left the rack.</h1>
        <Link to="/shop" className="mt-4 inline-block text-sm text-muted hover:text-fg">
          Back to shop
        </Link>
      </main>
    );
  }

  const chosen = size ?? product.sizes[Math.min(2, product.sizes.length - 1)]!;
  const looks = looksForProduct(product.id);
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/shop" className="text-xs uppercase tracking-[0.14em] text-muted hover:text-fg">
        Shop
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl bg-secondary">
          <img src={product.image} alt={product.name} className="aspect-3/4 w-full object-cover" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
            {product.designer} · {product.category}
          </p>
          {product.designer === "Aurel" && (
            <p className="mt-3 inline-flex rounded-full border border-border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              Virtual design
            </p>
          )}
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-3 text-lg tabular-nums">{priceLabel(product.price)}</p>
          <p className="mt-1 text-xs text-muted">
            {product.designer === "Aurel"
              ? "An Aurel drawing. It is not for sale."
              : `Suggested retail, as listed by ${product.designer}.`}
          </p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">{product.description}</p>

          <div className="mt-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Size</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(product.id, s)}
                  className={cn(
                    "h-11 min-w-11 rounded-md border px-3 text-sm tabular-nums transition-colors",
                    chosen === s
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border hover:border-fg/30",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            <Button
              size="lg"
              className="flex-1"
              onClick={() => {
                addToCart(product.id, chosen);
                toast(
                  product.designer === "Aurel"
                    ? "Virtual design. It stays in the studio."
                    : `${product.name} added to the bag`,
                );
              }}
            >
              {product.designer === "Aurel" ? "Keep in the studio" : "Add to bag"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={() => {
                drape(product.id);
                navigate({ to: "/studio" });
              }}
            >
              Try on {museId === "you" && customMuse ? "you" : "a muse"}
            </Button>
          </div>
          {product.designer !== "Aurel" && (
            <>
          <a
            href={product.productUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm text-fg underline-offset-4 hover:underline"
          >
            Buy at {product.designer} · {priceLabel(product.price)}
          </a>
          <p className="mt-3 text-xs text-muted">
            AUREL does not sell this piece. The bag keeps the look. Buying happens on {product.designer}'s site.
          </p>
            </>
          )}

          {looks.length > 0 && (
            <div className="mt-10">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Worn in</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {looks.map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    className="text-left"
                    onClick={() => {
                      applyLook(look.id);
                      navigate({ to: "/studio", search: { look: look.id } });
                    }}
                  >
                    <img src={look.image} alt={look.name} className="aspect-3/4 rounded-lg object-cover" />
                    <p className="mt-2 text-sm font-medium">{look.name}</p>
                    <p className="text-xs text-muted">Try the look</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl font-medium">Also on the rack</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <Link key={p.id} to="/shop/$id" params={{ id: p.id }} className="group block">
                <img
                  src={p.image}
                  alt={p.name}
                  className="aspect-3/4 rounded-lg object-cover"
                />
                <p className="mt-2 text-sm font-medium">{p.name}</p>
                <p className="text-sm tabular-nums text-muted">{money(p.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
