import { Link, useRouterState } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useAtelier } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CartSheet } from "@/components/layout/cart-sheet";
import { Mark, Wordmark } from "@/components/brand/wordmark";

const NAV = [
  { to: "/", label: "Atelier" },
  { to: "/studio", label: "Studio" },
  { to: "/shop", label: "Shop" },
] as const;

export function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const count = useAtelier((s) => s.cart.reduce((n, l) => n + l.qty, 0));
  const open = useAtelier((s) => s.cartOpen);
  const setCartOpen = useAtelier((s) => s.setCartOpen);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-fg">
            <Mark />
            <Wordmark className="text-sm sm:text-base" />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            {NAV.map((item) => {
              const active =
                item.to === "/"
                  ? pathname === "/"
                  : pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm transition-colors duration-150",
                    active ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative ml-1 inline-flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:bg-secondary"
              aria-label="Open bag"
            >
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="absolute top-1.5 right-1.5 flex min-w-4 justify-center rounded-full bg-accent px-1 text-xs leading-4 font-medium text-accent-fg tabular-nums">
                  {count}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>
      <CartSheet open={open} onOpenChange={setCartOpen} />
    </>
  );
}
