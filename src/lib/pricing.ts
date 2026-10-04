import { getProduct, isOutside, LOOKS, type Product } from "./catalog";

export const MEMBER_PRICE = 18;
export const MEMBER_RATE = 0.1;
export const BUNDLE_RATE = 0.08;
export const BUNDLE_MIN = 3;
export const FREE_SHIP_AT = 180;
export const SHIPPING = 14;
export const TAX_RATE = 0.085;
export const STYLIST_NOTE = 12;
export const MIN_MULTIPLE = 1.55;

export type CartLine = {
  productId: string;
  size: string;
  qty: number;
};

export function floorPrice(product: Product) {
  return Math.ceil(product.cost * MIN_MULTIPLE);
}

export function bundleLookId(lines: CartLine[]) {
  const ids = new Set(lines.map((l) => l.productId));
  let best: { id: string; hits: number } | undefined;
  for (const look of LOOKS) {
    const hits = look.productIds.filter((id) => ids.has(id)).length;
    if (hits >= BUNDLE_MIN && (!best || hits > best.hits)) {
      best = { id: look.id, hits };
    }
  }
  return best?.id;
}

export function linePrice(product: Product, opts: { member: boolean; bundled: boolean }) {
  if (product.productUrl) return product.price;
  let price = product.price;
  if (opts.bundled) price = Math.round(price * (1 - BUNDLE_RATE));
  if (opts.member) price = Math.round(price * (1 - MEMBER_RATE));
  return Math.max(price, floorPrice(product));
}

export function completeLookHint(lines: CartLine[]) {
  const ids = new Set(lines.map((l) => l.productId));
  let best:
    | {
        lookId: string;
        name: string;
        missing: Product[];
        hits: number;
      }
    | undefined;
  for (const look of LOOKS) {
    const hits = look.productIds.filter((id) => ids.has(id)).length;
    if (hits === 0 || hits === look.productIds.length) continue;
    if (hits >= 2 || (hits === 1 && look.productIds.length <= 3)) {
      const missing = look.productIds
        .filter((id) => !ids.has(id))
        .map(getProduct)
        .filter((p): p is Product => !!p);
      if (!best || hits > best.hits) {
        best = { lookId: look.id, name: look.name, missing, hits };
      }
    }
  }
  return best;
}

export function totals(
  lines: CartLine[],
  opts: { member: boolean; stylistNote: boolean },
) {
  const bundleId = bundleLookId(lines);
  const bundleSet = bundleId
    ? new Set(LOOKS.find((l) => l.id === bundleId)?.productIds ?? [])
    : new Set<string>();

  let retail = 0;
  let apparel = 0;
  let saved = 0;

  for (const line of lines) {
    const product = getProduct(line.productId);
    if (!product) continue;
    const bundled = bundleSet.has(product.id);
    const paid = linePrice(product, { member: opts.member, bundled });
    retail += product.price * line.qty;
    apparel += paid * line.qty;
    saved += (product.price - paid) * line.qty;
  }

  const handedOff =
    lines.length > 0 &&
    lines.every((line) => {
      const product = getProduct(line.productId);
      return !!product && isOutside(product.productUrl);
    });
  const virtualOnly =
    lines.length > 0 &&
    lines.every((line) => {
      const product = getProduct(line.productId);
      return !!product && !isOutside(product.productUrl);
    });

  const memberFee = handedOff ? 0 : opts.member ? MEMBER_PRICE : 0;
  const stylist = handedOff ? 0 : opts.stylistNote ? STYLIST_NOTE : 0;
  const ship = handedOff
    ? 0
    : apparel >= FREE_SHIP_AT || opts.member
      ? 0
      : lines.length
        ? SHIPPING
        : 0;
  const taxable = handedOff ? 0 : apparel + memberFee + stylist + ship;
  const tax = Math.round(taxable * TAX_RATE);
  const total = handedOff ? retail : taxable + tax;
  const shipRemain = handedOff ? 0 : Math.max(0, FREE_SHIP_AT - apparel);

  return {
    retail,
    apparel: handedOff ? retail : apparel,
    saved: handedOff ? 0 : saved,
    memberFee,
    stylist,
    ship,
    tax,
    total,
    bundleId: handedOff ? undefined : bundleId,
    shipRemain,
    handedOff,
    virtualOnly,
    itemCount: lines.reduce((n, l) => n + l.qty, 0),
  };
}
