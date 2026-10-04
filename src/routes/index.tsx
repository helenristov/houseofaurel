import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PromptBar } from "@/components/prompt-bar";
import { LOOKS, PRODUCTS, WARDROBES, getMuse, isOutside, lookTotal } from "@/lib/catalog";
import { money, priceLabel } from "@/lib/utils";
import { Mark, Wordmark } from "@/components/brand/wordmark";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const navigate = useNavigate();
  const [web, setWeb] = useState("");

  return (
    <main>
      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="rise-in flex items-center gap-3">
            <Mark className="size-14" />
            <Wordmark className="text-xl" />
          </div>
          <p className="rise-in stagger-1 mt-6 text-xs font-medium uppercase tracking-[0.22em] text-muted">
            The door is open
          </p>
          <h1 className="rise-in stagger-1 mt-4 max-w-3xl font-display text-5xl leading-[0.95] font-medium tracking-tight text-fg sm:text-6xl lg:text-7xl">
            Come in. The night is not dressed yet.
          </h1>
          <p className="rise-in stagger-2 mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Name the hour and the trouble. Borrow a skirt from one house and the shoes from another, see it on a muse or on you, then follow the thread to the real piece.
          </p>
          <div className="rise-in stagger-3 mt-8 max-w-xl">
            <PromptBar
              onSubmit={(q) =>
                navigate({ to: "/studio", search: { q } })
              }
            />
            <form
              className="mt-3 flex items-stretch gap-2 rounded-xl border border-border bg-surface p-1.5"
              onSubmit={(event) => {
                event.preventDefault();
                const query = web.trim();
                if (!query) return;
                navigate({ to: "/studio", search: { web: query } });
              }}
            >
              <label className="sr-only" htmlFor="home-web">
                Search anywhere
              </label>
              <input
                id="home-web"
                value={web}
                onChange={(event) => setWeb(event.target.value)}
                placeholder="Or search anywhere — a polka mini, a gold cuff"
                className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-fg outline-none placeholder:text-subtle"
                maxLength={160}
                autoComplete="off"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center rounded-md bg-fg px-4 text-sm font-medium text-surface"
              >
                Search
              </button>
            </form>
            <Link to="/studio" className="mt-3 inline-block text-sm text-muted hover:text-fg">
              Or add yourself as a muse
            </Link>
          </div>
        </div>
        <div className="relative">
          <img
            src="/images/continuous-salon.jpg?v=6"
            alt="Cream polka-dot dress beside a cream convertible"
            className="aspect-[40/21] w-full object-cover object-top"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-fg/50 to-transparent p-5 pt-16 text-surface">
            <div>
              <p className="font-display text-2xl">The salon</p>
              <p className="text-sm text-surface/80">Open a wardrobe</p>
            </div>
            <Link
              to="/studio"
              search={{}}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-surface px-4 text-sm font-medium text-fg"
            >
              Try it on
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Looks</p>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-tight">Worn, then bought at the house.</h2>
          </div>
          <Link to="/studio" className="hidden text-sm text-muted hover:text-fg sm:inline">
            Open studio
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {LOOKS.map((look) => {
            const muse = getMuse(look.museId);
            return (
              <Link
                key={look.id}
                to="/studio"
                search={{ look: look.id }}
                className="group block"
              >
                <div className="overflow-hidden rounded-xl bg-secondary">
                  <img
                    src={look.image}
                    alt={look.name}
                    className="aspect-2/3 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{look.name}</p>
                    <p className="text-sm text-muted">
                      {muse?.name} · {look.productIds.length} pieces
                    </p>
                  </div>
                  <p className="text-sm tabular-nums text-muted">{money(lookTotal(look))}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-bg-elevated">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">01</p>
            <h3 className="mt-2 font-display text-2xl">Prompt</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Tell us the room, the weather, the hour. The stylist reads the rack and answers with a look — not a feed.
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">02</p>
            <h3 className="mt-2 font-display text-2xl">Try on</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Pieces sit on a muse. Swap a shirt, drop a coat, keep the trousers. You see the outfit before you buy it.
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">03</p>
            <h3 className="mt-2 font-display text-2xl">Leave with it</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              The bag holds the look. Pieces from a house open on that house’s site. Aurel charms are virtual designs and stay here.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Wardrobes</p>
          <h2 className="mt-2 font-display text-4xl font-medium tracking-tight">Choose a house.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {WARDROBES.map((w) => (
              <Link
                key={w.id}
                to="/shop"
                search={{ house: w.id }}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <p className="font-display text-2xl">{w.name}</p>
                <p className="mt-2 text-sm text-muted">{w.note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">The rack</p>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-tight">The pieces, by house.</h2>
          </div>
          <Link to="/shop" className="text-sm text-muted hover:text-fg">
            Shop all
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {PRODUCTS.slice(0, 8).map((p) => (
            <div key={p.id}>
              <Link to="/shop/$id" params={{ id: p.id }} className="group block">
                <div className="overflow-hidden rounded-lg bg-secondary">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="aspect-3/4 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2 text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted">{p.designer}</p>
                <p className="text-sm tabular-nums text-muted">{priceLabel(p.price)}</p>
              </Link>
              {isOutside(p.productUrl) && (
              <a
                href={p.productUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs text-muted underline-offset-4 hover:text-fg hover:underline"
              >
                The original
              </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border px-4 py-10 text-center text-xs text-muted">
        <Wordmark className="text-xs text-fg" />
        <p className="mt-2">A fitting-room atelier · looks priced as worn</p>
      </footer>
    </main>
  );
}
