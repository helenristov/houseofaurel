import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, Check, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { PromptBar } from "@/components/prompt-bar";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES,
  LOOKS,
  MUSES,
  PRODUCTS,
  WARDROBES,
  getLook,
  getMuse,
  getProduct,
  isOutside,
  localSearch,
  missingFromLook,
  resolveLook,
  wornIds,
  type Category,
} from "@/lib/catalog";
import { findLook } from "@/lib/stylist";
import { searchWeb, type WebPiece } from "@/lib/find-online";
import { dressMuse } from "@/lib/try-on";
import { readMusePhoto } from "@/lib/muse-photo";
import { useAtelier } from "@/lib/store";
import { cn, money, priceLabel } from "@/lib/utils";

type StudioSearch = { q?: string; look?: string; house?: string; web?: string };

export const Route = createFileRoute("/studio")({
  validateSearch: (search: Record<string, unknown>): StudioSearch => ({
    q: typeof search.q === "string" ? search.q : undefined,
    look: typeof search.look === "string" ? search.look : undefined,
    house: typeof search.house === "string" ? search.house : undefined,
    web: typeof search.web === "string" ? search.web : undefined,
  }),
  component: StudioPage,
});

function StudioPage() {
  const { q, look: lookParam, house: houseParam, web } = Route.useSearch();
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [slotFilter, setSlotFilter] = useState<Category | "all">("all");
  const [house, setHouse] = useState(
    WARDROBES.some((w) => w.id === houseParam) ? houseParam! : "chanel",
  );
  const [searching, setSearching] = useState(false);
  const [webQuery, setWebQuery] = useState(web ?? "");
  const [webHits, setWebHits] = useState<WebPiece[]>([]);
  const [dressing, setDressing] = useState(false);
  const [dressError, setDressError] = useState<string | null>(null);
  const [portrait, setPortrait] = useState<string | null>(null);
  const [dressedKey, setDressedKey] = useState<string | null>(null);
  const dressedCache = useRef(new Map<string, string>());

  const museId = useAtelier((s) => s.museId);
  const slots = useAtelier((s) => s.slots);
  const lookId = useAtelier((s) => s.lookId);
  const lookbook = useAtelier((s) => s.lookbook);
  const applyLook = useAtelier((s) => s.applyLook);
  const setMuse = useAtelier((s) => s.setMuse);
  const drape = useAtelier((s) => s.drape);
  const undrape = useAtelier((s) => s.undrape);
  const addLookToCart = useAtelier((s) => s.addLookToCart);
  const addToCart = useAtelier((s) => s.addToCart);
  const toggleLookbook = useAtelier((s) => s.toggleLookbook);
  const customMuse = useAtelier((s) => s.customMuse);
  const setCustomMuse = useAtelier((s) => s.setCustomMuse);
  const clearCustomMuse = useAtelier((s) => s.clearCustomMuse);
  const found = useAtelier((s) => s.found);
  const pinFound = useAtelier((s) => s.pinFound);

  useEffect(() => {
    if (lookParam && getLook(lookParam)) {
      applyLook(lookParam);
      const look = getLook(lookParam);
      setTitle(look?.name ?? null);
      setNote(look?.note ?? null);
      if (look) setHouse(look.wardrobeId);
    }
  }, [lookParam, applyLook]);

  useEffect(() => {
    if (!q) return;
    void runPrompt(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    if (!web) return;
    void runWeb(web);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [web]);

  async function runWeb(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;
    setWebQuery(trimmed);
    setSearching(true);
    setTitle("Looking outside the rack");
    setNote("Searching for a piece you can try on and buy.");
    try {
      const result = await searchWeb({ data: { query: trimmed } });
      if (!result.ok) {
        toast(result.error);
        setNote(result.error);
        return;
      }
      setWebHits(result.items);
      setTitle("From the web");
      setNote(result.note);
    } catch {
      toast("Couldn’t reach the search.");
    } finally {
      setSearching(false);
    }
  }

  async function runPrompt(prompt: string) {
    const instant = localSearch(prompt);
    const look = instant.lookId ? getLook(instant.lookId) : undefined;
    if (look) {
      applyLook(look.id);
      setHouse(look.wardrobeId);
    } else instant.productIds.forEach(drape);
    setTitle(instant.title);
    setNote(instant.note);
    setPending(true);
    try {
      const result = await findLook({ data: { prompt } });
      if (result.lookId) {
        applyLook(result.lookId);
        const next = getLook(result.lookId);
        if (next) setHouse(next.wardrobeId);
      } else result.productIds.forEach(drape);
      setTitle(result.title);
      setNote(result.note);
    } catch {
      toast("Couldn’t reach the stylist — showing a floor match.");
    } finally {
      setPending(false);
    }
  }

  const muse = getMuse(museId) ?? MUSES[0]!;
  const usingYou = museId === "you" && !!customMuse;
  const matched = usingYou ? undefined : lookId ? getLook(lookId) : resolveLook(slots, museId);
  const worn = wornIds(slots)
    .map((id) => {
      const product = getProduct(id);
      if (product) return { ...product, found: false as const, visual: "" };
      const piece = found.find((item) => item.id === id);
      if (!piece) return;
      return { ...piece, found: true as const };
    })
    .filter((p): p is NonNullable<typeof p> => !!p);
  const baseImage = usingYou && customMuse ? customMuse.image : muse.image;
  const wornKey =
    worn.length > 0
      ? `${usingYou ? customMuse!.id : muse.id}:${worn
          .map((p) => p.id)
          .slice()
          .sort()
          .join(",")}`
      : "";
  const dressedImage = portrait && dressedKey === wornKey ? portrait : undefined;
  const showingDressed = !!dressedImage;
  const hasFound = worn.some((p) => p.found);
  const viewport = showingDressed
    ? dressedImage
    : usingYou
      ? customMuse!.image
      : hasFound
        ? muse.image
        : (matched?.image ?? muse.image);

  const dressFlight = useRef("");
  async function seeOnYou() {
    if (worn.length === 0 || !wornKey || dressFlight.current === wornKey) return;
    const cached = dressedCache.current.get(wornKey);
    if (cached) {
      setPortrait(cached);
      setDressedKey(wornKey);
      setDressError(null);
      return;
    }
    dressFlight.current = wornKey;
    setDressing(true);
    setDressError(null);
    try {
      const result = await dressMuse({
        data: {
          image: baseImage,
          productIds: worn.filter((p) => !p.found).map((p) => p.id),
          notes: worn.map((p) => ({
            category: p.category,
            name: p.name,
            color: p.color,
            fabric: p.fabric,
            visual: p.visual,
            image: p.image,
          })),
        },
      });
      if (!result.ok) {
        setDressError(result.error);
        toast(result.error);
        return;
      }
      dressedCache.current.set(wornKey, result.image);
      setPortrait(result.image);
      setDressedKey(wornKey);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn’t dress this piece.";
      setDressError(message);
      toast(message);
    } finally {
      dressFlight.current = "";
      setDressing(false);
    }
  }

  const dressStarted = useRef("");
  useEffect(() => {
    if (!hasFound || !wornKey || dressStarted.current === wornKey) return;
    dressStarted.current = wornKey;
    void seeOnYou();
  }, [hasFound, wornKey]);
  const figureName = usingYou ? "You" : muse.name;
  const total = worn.reduce((n, p) => n + p.price, 0);
  const missing = matched ? missingFromLook(matched, slots) : [];
  const saved = lookbook.includes(matched?.id ?? "");

  const rack = useMemo(() => {
    return (slotFilter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === slotFilter)).filter(
      (p) => p.wardrobeId === house,
    );
  }, [slotFilter, house]);

  const museLooks = LOOKS.filter((l) => l.wardrobeId === house);

  async function onOwnPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const looksLikeImage =
      file.type.startsWith("image/") ||
      file.type === "" ||
      /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name);
    if (!looksLikeImage) {
      toast("Choose a photo — JPG, PNG, or WebP.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      toast("That photo is over 12 MB. Try a smaller one.");
      return;
    }
    try {
      const image = await readMusePhoto(file);
      setCustomMuse(image);
      setTitle("You");
      setNote("A new muse, from your photo. Pin pieces, then see them on you.");
    } catch {
      toast("Couldn’t read that photo. Try a JPG or PNG.");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">Studio</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Try it on.
        </h1>
        <div className="mt-6 space-y-4">
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
              The rack <span className="font-normal normal-case tracking-normal">· houses already here</span>
            </p>
            <PromptBar
              initial={q ?? ""}
              pending={pending}
              size="md"
              suggestions={false}
              placeholder="Black evening dress, pearls"
              onSubmit={runPrompt}
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Anywhere <span className="font-normal normal-case tracking-normal">· any shop online</span>
            </p>
            <form
              className="flex items-stretch gap-2 rounded-xl border border-border bg-surface p-1.5"
              onSubmit={(event) => {
                event.preventDefault();
                void runWeb(webQuery);
              }}
            >
              <label className="sr-only" htmlFor="web-search">
                Search any shop online
              </label>
              <input
                id="web-search"
                value={webQuery}
                onChange={(event) => setWebQuery(event.target.value)}
                placeholder="A polka mini, a gold cuff"
                className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-fg outline-none placeholder:text-subtle"
                maxLength={160}
                autoComplete="off"
              />
              <Button type="submit" disabled={searching} className="shrink-0">
                {searching ? "Looking…" : "Search"}
              </Button>
            </form>
          </div>
        </div>
        {(title || note) && (
          <div className="drape-in mt-4 rounded-xl border border-border bg-bg-elevated px-4 py-3">
            {title && <p className="font-medium">{title}</p>}
            {note && <p className="mt-1 text-sm text-muted">{note}</p>}
          </div>
        )}
      </div>

      {webHits.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">From the web</p>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
            {webHits.map((piece) => {
              const on = slots[piece.category] === piece.id;
              return (
                <div
                  key={piece.id}
                  className={cn(
                    "w-40 shrink-0 overflow-hidden rounded-xl border bg-surface",
                    on ? "border-accent" : "border-border",
                  )}
                >
                  {piece.image ? (
                    <img src={piece.image} alt="" className="aspect-3/4 w-full object-cover" />
                  ) : (
                    <div className="flex aspect-3/4 items-end bg-secondary p-3">
                      <p className="font-display text-lg leading-tight">{piece.color}</p>
                    </div>
                  )}
                  <div className="px-2.5 pt-2.5">
                    <p className="truncate text-sm font-medium">{piece.name}</p>
                    <p className="truncate text-xs text-muted">{piece.designer}</p>
                    <p className="text-xs tabular-nums text-muted">{priceLabel(piece.price)}</p>
                  </div>
                  <div className="flex items-center justify-between px-2.5 pt-1 pb-2.5">
                    <button
                      type="button"
                      className="text-xs underline-offset-4 hover:underline"
                      onClick={() => {
                        pinFound(piece);
                        setTitle(piece.name);
                        setNote(`${piece.visual} Buy it at ${piece.designer}.`);
                      }}
                    >
                      {on ? "Pinned" : "Try on"}
                    </button>
                    <a
                      href={piece.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs underline-offset-4 hover:underline"
                    >
                      Buy
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <section>
          <div className="overflow-hidden rounded-2xl bg-secondary">
            <div className="relative">
              <img
                key={showingDressed ? wornKey : usingYou ? customMuse!.id : viewport}
                src={viewport}
                alt={usingYou ? "You" : (matched?.name ?? muse.name)}
                className={cn(
                  "drape-in aspect-2/3 w-full object-cover sm:aspect-3/4",
                  usingYou && "object-top",
                  dressing && "opacity-60",
                )}
              />
              {dressing && (
                <p className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-fg/80 px-3 py-1 text-sm text-surface">
                  Dressing {figureName.toLowerCase()}…
                </p>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-fg/55 to-transparent p-4 pt-16 text-surface">
                <div>
                  <p className="font-display text-2xl">{usingYou ? "You" : (matched?.name ?? "Mixed look")}</p>
                  <p className="text-sm text-surface/80">
                    {figureName}
                    {usingYou
                      ? showingDressed
                        ? ` · dressed · ${worn.length} pieces`
                        : ` · ${worn.length} pinned`
                      : matched
                        ? ` · ${matched.productIds.length} pieces`
                        : ` · ${worn.length} pinned`}
                  </p>
                </div>
                <p className="text-sm tabular-nums">{money(total)}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {customMuse && (
              <button
                type="button"
                onClick={() => {
                  setMuse("you");
                  setTitle("You");
                  setNote("Your photo is the muse. Pin pieces and the look is priced on you.");
                }}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors",
                  usingYou
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface text-fg hover:border-fg/20",
                )}
              >
                <img src={customMuse.image} alt="" className="size-8 rounded-full object-cover" />
                You
              </button>
            )}
            {MUSES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMuse(m.id);
                  setNote(m.note);
                  setTitle(m.name);
                }}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors",
                  m.id === museId && !usingYou
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface text-fg hover:border-fg/20",
                )}
              >
                <img src={m.image} alt="" className="size-8 rounded-full object-cover" />
                {m.name}
              </button>
            ))}
            <label
              className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-dashed border-border bg-surface py-1 pr-3 pl-1 text-sm text-fg transition-colors hover:border-fg/20"
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif"
                className="sr-only"
                onChange={onOwnPhoto}
              />
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-secondary">
                <ImagePlus className="size-4" />
              </span>
              {customMuse ? "Change" : "New muse"}
            </label>
            {customMuse && (
              <button
                type="button"
                onClick={() => {
                  clearCustomMuse();
                  const house = getMuse("isla") ?? MUSES[0]!;
                  setNote(house.note);
                  setTitle(house.name);
                }}
                className="shrink-0 self-center px-2 text-xs text-muted hover:text-fg"
              >
                Remove
              </button>
            )}
          </div>
          {worn.length > 0 && (
            <div className="mt-3">
              <Button
                type="button"
                className="w-full"
                disabled={dressing}
                onClick={() => void seeOnYou()}
              >
                {dressing
                  ? `Dressing ${figureName}…`
                  : showingDressed
                    ? `See this mix again`
                    : `See this mix on ${figureName}`}
              </Button>
              {dressError && <p className="mt-2 text-xs text-red-800">{dressError}</p>}
              <p className="mt-2 text-xs text-muted">
                Pin from the rack or from the web, then dress {figureName}.
              </p>
            </div>
          )}

          <div className="mt-3 flex gap-2 overflow-x-auto">
            {museLooks.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  applyLook(l.id);
                  if (usingYou) {
                    setTitle("You");
                    setNote(`${l.name}. ${l.note}`);
                  } else {
                    setTitle(l.name);
                    setNote(l.note);
                  }
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
                  (usingYou ? lookId === l.id : matched?.id === l.id)
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border text-muted hover:text-fg",
                )}
              >
                {l.name}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
            {usingYou ? "On you" : "On the muse"}
          </p>
          <ul className="mt-3 space-y-2">
            {(["dress", "top", "bottom", "outer", "shoes", "extra"] as Category[]).map((cat) => {
              const id = slots[cat];
              const product = id
                ? getProduct(id) ?? found.find((item) => item.id === id)
                : undefined;
              return (
                <li
                  key={cat}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2"
                >
                  <button
                    type="button"
                    onClick={() => setSlotFilter(cat)}
                    className="w-16 shrink-0 text-left text-xs font-medium uppercase tracking-[0.14em] text-muted"
                  >
                    {CATEGORIES.find((c) => c.id === cat)?.label ?? cat}
                  </button>
                  {product ? (
                    <>
                      <img
                        src={product.image || "/images/muses/isla.jpg"}
                        alt=""
                        className={cn("size-12 rounded-md object-cover", !product.image && "opacity-30")}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted">{product.designer}</p>
                        {isOutside(product.productUrl) ? (
                        <a
                          href={product.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-muted underline-offset-4 hover:text-fg hover:underline"
                        >
                          The original · {priceLabel(product.price)}
                        </a>
                        ) : (
                          <p className="text-xs text-muted">{priceLabel(product.price)}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="px-2 text-xs text-muted hover:text-fg"
                        onClick={() => undrape(cat)}
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSlotFilter(cat)}
                      className="text-sm text-subtle"
                    >
                      Pin a {cat}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {missing.length > 0 && matched && (
            <div className="mt-4 rounded-xl border border-border bg-bg-elevated p-4">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Complete {matched.name}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                {missing.map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <img src={p.image} alt="" className="size-10 rounded-md object-cover" />
                    <p className="flex-1 text-sm">
                      {p.name}
                      <span className="ml-2 tabular-nums text-muted">{money(p.price)}</span>
                    </p>
                    <Button size="sm" variant="outline" onClick={() => drape(p.id)}>
                      Pin
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Button
              className="flex-1"
              size="lg"
              disabled={worn.length === 0}
              onClick={() => {
                const housePieces = worn.filter((p) => !p.found);
                const outside = worn.filter((p) => p.found);
                if (matched && outside.length === 0) addLookToCart(matched.id);
                else housePieces.forEach((p) => addToCart(p.id));
                if (outside.length) {
                  toast("Open the original to buy a piece from the web.");
                } else if (housePieces.every((p) => !isOutside(p.productUrl))) {
                  toast("Virtual design. It stays in the studio.");
                } else {
                  toast("Look added to bag");
                }
              }}
            >
              Add look · {money(total)}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="sm:w-11 sm:px-0"
              disabled={!matched}
              onClick={() => matched && toggleLookbook(matched.id)}
              aria-label="Save look"
            >
              {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">
            Three pieces from the same look take 8% off. Studio members take 10% and skip shipping.
          </p>

          <div className="mt-8">
            <div className="flex gap-2 overflow-x-auto">
              {WARDROBES.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setHouse(w.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs",
                    house === w.id ? "border-accent bg-accent text-accent-fg" : "border-border text-muted",
                  )}
                >
                  {w.name}
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-1 overflow-x-auto">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSlotFilter(c.id)}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1.5 text-xs transition-colors",
                    slotFilter === c.id ? "bg-accent text-accent-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
              {rack.map((p) => {
                const on = slots[p.category] === p.id;
                return (
                  <div
                    key={p.id}
                    className={cn(
                      "overflow-hidden rounded-xl border transition-colors",
                      on ? "border-accent" : "border-border",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => (on ? undrape(p.category) : drape(p.id))}
                      className="group w-full text-left"
                    >
                      <div className="relative">
                        <img src={p.image} alt="" className="aspect-3/4 w-full object-cover" />
                        {!isOutside(p.productUrl) && (
                          <span className="absolute top-2 left-2 rounded-full bg-surface/90 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em]">
                            Virtual design
                          </span>
                        )}
                        {on && (
                          <span className="absolute top-2 right-2 inline-flex size-6 items-center justify-center rounded-full bg-accent text-accent-fg">
                            <Check className="size-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="px-2.5 pt-2.5">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="text-xs tabular-nums text-muted">{priceLabel(p.price)}</p>
                      </div>
                    </button>
                    {isOutside(p.productUrl) && (
                    <a
                      href={p.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block px-2.5 pt-1 pb-2.5 text-xs underline-offset-4 hover:underline"
                    >
                      The original
                    </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <div className="mt-10 flex justify-center">
        <Link to="/shop" className="text-sm text-muted hover:text-fg">
          Browse the full rack
        </Link>
      </div>
    </main>
  );
}
