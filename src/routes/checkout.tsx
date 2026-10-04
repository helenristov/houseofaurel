import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getLook, getProduct, isOutside } from "@/lib/catalog";
import { totals, type CartLine } from "@/lib/pricing";
import { useAtelier } from "@/lib/store";
import { money } from "@/lib/utils";

function houseLabel(cart: CartLine[]) {
  const names = [
    ...new Set(
      cart.flatMap((line) => {
        const product = getProduct(line.productId);
        return product && isOutside(product.productUrl) ? [product.designer] : [];
      }),
    ),
  ];
  if (names.length <= 1) return names[0] ?? "the house";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export const Route = createFileRoute("/checkout")({ component: CheckoutPage });

function CheckoutPage() {
  const cart = useAtelier((s) => s.cart);
  const member = useAtelier((s) => s.member);
  const stylistNote = useAtelier((s) => s.stylistNote);
  const lastOrder = useAtelier((s) => s.lastOrder);
  const placeOrder = useAtelier((s) => s.placeOrder);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [placed, setPlaced] = useState<string | null>(null);

  const t = totals(cart, { member, stylistNote });
  const bundle = t.bundleId ? getLook(t.bundleId) : undefined;

  if (placed && lastOrder) {
    const order = lastOrder;
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Confirmed</p>
        <h1 className="mt-3 font-display text-4xl font-medium tracking-tight">
          It’s on its way to the studio.
        </h1>
        <p className="mt-4 text-muted">
          Order {order?.id} · {money(order?.total ?? 0)}
        </p>
        <p className="mt-2 text-sm text-muted">
          This is a preview atelier — nothing is charged. The look is yours to keep trying on.
        </p>
        <Button asChild className="mt-8">
          <Link to="/studio">Back to the studio</Link>
        </Button>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-medium">The bag is empty.</h1>
        <p className="mt-3 text-muted">Try a look on first, then bring it here.</p>
        <Button asChild className="mt-8">
          <Link to="/studio">Open studio</Link>
        </Button>
      </main>
    );
  }

  if (t.virtualOnly) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Virtual design</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">It stays in the studio.</h1>
        <p className="mt-3 text-sm text-muted">
          These are Aurel drawings. They are not for sale.
        </p>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {cart.map((line) => {
            const product = getProduct(line.productId);
            if (!product) return null;
            return (
              <li key={`${line.productId}-${line.size}`} className="flex items-center gap-4 py-4">
                <img src={product.image} alt="" className="size-16 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{product.name}</p>
                  <p className="mt-1 inline-flex rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                    Virtual design
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <Button asChild variant="outline" className="mt-8">
          <Link to="/studio">Back to the studio</Link>
        </Button>
      </main>
    );
  }

  if (t.handedOff) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">The look</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">
          Open it at {houseLabel(cart)}.
        </h1>
        <p className="mt-3 text-sm text-muted">
          Suggested retail, as listed by {houseLabel(cart)}. AUREL does not take payment or ship these pieces.
        </p>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {cart.map((line) => {
            const product = getProduct(line.productId);
            if (!product) return null;
            return (
              <li key={`${line.productId}-${line.size}`} className="flex items-center gap-4 py-4">
                <img src={product.image} alt="" className="size-16 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{product.name}</p>
                  <p className="text-xs text-muted">
                    {product.designer} · {line.size} · {money(product.price)}
                  </p>
                </div>
                {isOutside(product.productUrl) && (
                <a
                  href={product.productUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm underline-offset-4 hover:underline"
                >
                  Buy
                </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm">
          Suggested retail <span className="tabular-nums">{money(t.retail)}</span>
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link to="/studio">Back to the studio</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-12 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <section>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Checkout</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Leave with the look.</h1>
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !email.trim()) return;
            const id = placeOrder({
              name: name.trim(),
              email: email.trim(),
              total: t.total,
              itemCount: t.itemCount,
            });
            setPlaced(id);
          }}
        >
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              className="mt-1.5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              className="mt-1.5"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" className="mt-1.5" placeholder="Street, city" required />
          </div>
          <div>
            <Label htmlFor="card">Card</Label>
            <Input id="card" className="mt-1.5" placeholder="Preview — nothing is charged" />
          </div>
          <Button type="submit" size="lg" className="mt-4 w-full">
            Place order · {money(t.total)}
          </Button>
          <p className="text-xs text-muted">
            Preview checkout. Tax included. No payment is processed.
          </p>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl">Order</h2>
        <ul className="mt-5 space-y-3">
          {cart.map((line) => {
            const p = getProduct(line.productId);
            if (!p) return null;
            return (
              <li key={`${line.productId}-${line.size}`} className="flex gap-3">
                <img src={p.image} alt="" className="size-16 rounded-md object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted">
                    {line.size} · ×{line.qty}
                  </p>
                </div>
                <p className="text-sm tabular-nums">{money(p.price * line.qty)}</p>
              </li>
            );
          })}
        </ul>
        <Separator className="my-5" />
        <dl className="space-y-1.5 text-sm">
          <Row label="Retail" value={money(t.retail)} />
          {t.saved > 0 && (
            <Row
              label={bundle ? `${bundle.name} look / member` : "Savings"}
              value={`−${money(t.saved)}`}
            />
          )}
          {t.memberFee > 0 && <Row label="Studio membership" value={money(t.memberFee)} />}
          {t.stylist > 0 && <Row label="Fit note" value={money(t.stylist)} />}
          <Row label="Shipping" value={t.ship ? money(t.ship) : "Free"} />
          <Row label="Tax" value={money(t.tax)} />
        </dl>
        <Separator className="my-5" />
        <div className="flex justify-between font-medium">
          <span>Total</span>
          <span className="tabular-nums">{money(t.total)}</span>
        </div>
      </section>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
