import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getLook, getProduct, isOutside } from "@/lib/catalog";
import { completeLookHint, FREE_SHIP_AT, MEMBER_PRICE, STYLIST_NOTE, totals, type CartLine } from "@/lib/pricing";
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

export function CartSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const cart = useAtelier((s) => s.cart);
  const member = useAtelier((s) => s.member);
  const stylistNote = useAtelier((s) => s.stylistNote);
  const setQty = useAtelier((s) => s.setQty);
  const removeLine = useAtelier((s) => s.removeLine);
  const toggleMember = useAtelier((s) => s.toggleMember);
  const toggleStylist = useAtelier((s) => s.toggleStylist);
  const addToCart = useAtelier((s) => s.addToCart);
  const setCartOpen = useAtelier((s) => s.setCartOpen);

  const t = totals(cart, { member, stylistNote });
  const hint = completeLookHint(cart);
  const bundleLook = t.bundleId ? getLook(t.bundleId) : undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Bag</SheetTitle>
          <p className="mt-1 text-sm text-muted">
            {t.itemCount ? `${t.itemCount} piece${t.itemCount === 1 ? "" : "s"}` : "Empty"}
          </p>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <p className="text-sm text-muted">
              Nothing in the bag yet. Find a look in the studio and add it here.
            </p>
          ) : (
            <ul className="space-y-4">
              {cart.map((line) => {
                const product = getProduct(line.productId);
                if (!product) return null;
                return (
                  <li key={`${line.productId}-${line.size}`} className="flex gap-3">
                    <img
                      src={product.image}
                      alt=""
                      className="size-20 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">{product.name}</p>
                          <p className="text-xs text-muted">
                            {product.designer} · {line.size}
                          </p>
                          {!isOutside(product.productUrl) && (
                            <p className="mt-1 inline-flex rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                              Virtual design
                            </p>
                          )}
                        </div>
                        <p className="text-sm tabular-nums">{money(product.price)}</p>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex size-8 items-center justify-center rounded-md border border-border"
                          onClick={() => setQty(line.productId, line.size, line.qty - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-4 text-center text-sm tabular-nums">{line.qty}</span>
                        <button
                          type="button"
                          className="inline-flex size-8 items-center justify-center rounded-md border border-border"
                          onClick={() => setQty(line.productId, line.size, line.qty + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3" />
                        </button>
                        {isOutside(product.productUrl) && (
                        <a
                          href={product.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-fg underline-offset-4 hover:underline"
                        >
                          Buy at {product.designer}
                        </a>
                        )}
                        <button
                          type="button"
                          className="ml-auto text-muted hover:text-fg"
                          onClick={() => removeLine(line.productId, line.size)}
                          aria-label="Remove"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {hint && hint.missing[0] && (
            <div className="mt-6 rounded-xl border border-border bg-bg-elevated p-4">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Complete the look
              </p>
              <p className="mt-1 text-sm">
                {hint.name} still wants {hint.missing[0].name}.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => addToCart(hint.missing[0]!.id)}
              >
                Add · {money(hint.missing[0].price)}
              </Button>
            </div>
          )}

          {cart.length > 0 && !t.handedOff && !t.virtualOnly && (
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={toggleMember}
                className="flex w-full items-start gap-3 rounded-xl border border-border bg-bg-elevated p-4 text-left"
              >
                <span
                  className={`mt-0.5 size-4 shrink-0 rounded-sm border ${member ? "border-accent bg-accent" : "border-border bg-surface"}`}
                />
                <span>
                  <span className="block text-sm font-medium">Studio membership</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {money(MEMBER_PRICE)} · 10% off this bag, free shipping always.
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={toggleStylist}
                className="flex w-full items-start gap-3 rounded-xl border border-border bg-bg-elevated p-4 text-left"
              >
                <span
                  className={`mt-0.5 size-4 shrink-0 rounded-sm border ${stylistNote ? "border-accent bg-accent" : "border-border bg-surface"}`}
                />
                <span>
                  <span className="block text-sm font-medium">Fit note</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {money(STYLIST_NOTE)} · a short note on hem, size, and how to wear it.
                  </span>
                </span>
              </button>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-border px-6 py-5">
            {t.handedOff ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Suggested retail</span>
                  <span className="tabular-nums">{money(t.retail)}</span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  {houseLabel(cart)} sets the price and takes the order. AUREL only keeps the look.
                </p>
                <Button asChild className="mt-4 w-full" size="lg">
                  <Link to="/checkout" onClick={() => setCartOpen(false)}>
                    Open at {houseLabel(cart)}
                  </Link>
                </Button>
              </>
            ) : t.virtualOnly ? (
              <>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Virtual design</p>
                <p className="mt-2 text-xs text-muted">
                  These are Aurel drawings. They are not for sale.
                </p>
                <Button asChild className="mt-4 w-full" size="lg" variant="outline">
                  <Link to="/studio" onClick={() => setCartOpen(false)}>
                    Keep it in the studio
                  </Link>
                </Button>
              </>
            ) : (
              <>
            {!member && t.shipRemain > 0 && (
              <p className="mb-3 text-xs text-muted">
                {money(t.shipRemain)} to free shipping
                <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full bg-accent"
                    style={{ width: `${Math.min(100, (t.apparel / FREE_SHIP_AT) * 100)}%` }}
                  />
                </span>
              </p>
            )}
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{money(t.retail)}</dd>
              </div>
              {t.saved > 0 && (
                <div className="flex justify-between text-muted">
                  <dt>
                    {bundleLook ? `${bundleLook.name} look` : "Studio"}
                    {member ? " + member" : ""}
                  </dt>
                  <dd className="tabular-nums">−{money(t.saved)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="tabular-nums">{t.ship ? money(t.ship) : "Free"}</dd>
              </div>
            </dl>
            <Separator className="my-3" />
            <div className="flex justify-between text-sm font-medium">
              <span>Total due at checkout</span>
              <span className="tabular-nums">{money(t.apparel + t.memberFee + t.stylist + t.ship)}</span>
            </div>
            <Button asChild className="mt-4 w-full" size="lg">
              <Link to="/checkout" onClick={() => setCartOpen(false)}>
                Checkout
              </Link>
            </Button>
              </>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
