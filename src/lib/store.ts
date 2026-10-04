import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  LOOKS,
  getLook,
  getProduct,
  slotsFromLook,
  type Category,
  type Slots,
} from "./catalog";
import type { CartLine } from "./pricing";
import type { WebPiece } from "./find-online";

type Order = {
  id: string;
  name: string;
  email: string;
  total: number;
  itemCount: number;
  createdAt: string;
};

type State = {
  museId: string;
  slots: Slots;
  lookId?: string;
  sizeByProduct: Record<string, string>;
  cart: CartLine[];
  member: boolean;
  stylistNote: boolean;
  lookbook: string[];
  cartOpen: boolean;
  lastOrder?: Order;
  customMuse: { id: string; image: string } | null;
  found: WebPiece[];
  setMuse: (id: string) => void;
  setCustomMuse: (image: string) => void;
  clearCustomMuse: () => void;
  drape: (productId: string) => void;
  pinFound: (piece: WebPiece) => void;
  undrape: (category: Category) => void;
  applyLook: (lookId: string) => void;
  setSize: (productId: string, size: string) => void;
  addToCart: (productId: string, size?: string) => void;
  addLookToCart: (lookId: string) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  removeLine: (productId: string, size: string) => void;
  toggleMember: () => void;
  toggleStylist: () => void;
  toggleLookbook: (lookId: string) => void;
  setCartOpen: (open: boolean) => void;
  placeOrder: (info: { name: string; email: string; total: number; itemCount: number }) => string;
  clearCart: () => void;
};

const firstLook = LOOKS[0]!;

export const useAtelier = create<State>()(
  persist(
    (set, get) => ({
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
      found: [],
      setMuse: (id) => {
        if (id === "you") {
          if (get().customMuse) set({ museId: "you" });
          return;
        }
        const look = LOOKS.find((l) => l.museId === id);
        if (look) {
          set({ museId: id, lookId: look.id, slots: slotsFromLook(look) });
        } else {
          set({ museId: id, slots: {}, lookId: undefined });
        }
      },
      setCustomMuse: (image) =>
        set({
          customMuse: { id: crypto.randomUUID(), image },
          museId: "you",
          lookId: undefined,
        }),
      clearCustomMuse: () => {
        const fallback = LOOKS.find((l) => l.museId === "isla") ?? LOOKS[0]!;
        set({
          customMuse: null,
          museId: fallback.museId,
          lookId: fallback.id,
          slots: slotsFromLook(fallback),
        });
      },
      drape: (productId) => {
        const product = getProduct(productId);
        if (!product) return;
        const slots = { ...get().slots, [product.category]: product.id };
        if (product.category === "dress") {
          delete slots.top;
          delete slots.bottom;
        }
        if (product.category === "top" || product.category === "bottom") {
          delete slots.dress;
        }
        if (get().museId === "you" && get().customMuse) {
          set({ slots, lookId: undefined });
          return;
        }
        const look =
          LOOKS.find((l) => l.productIds.includes(productId) && l.museId === product.museId) ??
          LOOKS.find((l) => l.productIds.includes(productId));
        set({
          slots,
          museId: look?.museId ?? product.museId,
          lookId: look?.id,
        });
      },
      pinFound: (piece) => {
        const found = [piece, ...get().found.filter((item) => item.productUrl !== piece.productUrl)].slice(0, 16);
        const slots = { ...get().slots, [piece.category]: piece.id };
        if (piece.category === "dress") {
          delete slots.top;
          delete slots.bottom;
        }
        if (piece.category === "top" || piece.category === "bottom") {
          delete slots.dress;
        }
        set({ found, slots, lookId: undefined });
      },
      undrape: (category) => {
        const slots = { ...get().slots };
        delete slots[category];
        set({ slots, lookId: undefined });
      },
      applyLook: (lookId) => {
        const look = getLook(lookId);
        if (!look) return;
        if (get().museId === "you" && get().customMuse) {
          set({ lookId: look.id, slots: slotsFromLook(look) });
          return;
        }
        set({
          lookId: look.id,
          museId: look.museId,
          slots: slotsFromLook(look),
        });
      },
      setSize: (productId, size) =>
        set({ sizeByProduct: { ...get().sizeByProduct, [productId]: size } }),
      addToCart: (productId, size) => {
        const product = getProduct(productId);
        if (!product) return;
        const chosen =
          size ?? get().sizeByProduct[productId] ?? product.sizes[Math.min(2, product.sizes.length - 1)]!;
        const cart = [...get().cart];
        const idx = cart.findIndex((l) => l.productId === productId && l.size === chosen);
        if (idx >= 0) {
          cart[idx] = { ...cart[idx]!, qty: cart[idx]!.qty + 1 };
        } else {
          cart.push({ productId, size: chosen, qty: 1 });
        }
        set({
          cart,
          cartOpen: true,
          sizeByProduct: { ...get().sizeByProduct, [productId]: chosen },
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
          const chosen = sizes[id] ?? product.sizes[Math.min(2, product.sizes.length - 1)]!;
          sizes[id] = chosen;
          const idx = cart.findIndex((l) => l.productId === id && l.size === chosen);
          if (idx >= 0) {
            cart[idx] = { ...cart[idx]!, qty: cart[idx]!.qty + 1 };
          } else {
            cart.push({ productId: id, size: chosen, qty: 1 });
          }
        }
        set({ cart, sizeByProduct: sizes, cartOpen: true });
      },
      setQty: (productId, size, qty) => {
        if (qty <= 0) {
          set({ cart: get().cart.filter((l) => !(l.productId === productId && l.size === size)) });
          return;
        }
        set({
          cart: get().cart.map((l) =>
            l.productId === productId && l.size === size ? { ...l, qty } : l,
          ),
        });
      },
      removeLine: (productId, size) =>
        set({ cart: get().cart.filter((l) => !(l.productId === productId && l.size === size)) }),
      toggleMember: () => set({ member: !get().member }),
      toggleStylist: () => set({ stylistNote: !get().stylistNote }),
      toggleLookbook: (lookId) => {
        const has = get().lookbook.includes(lookId);
        set({
          lookbook: has ? get().lookbook.filter((id) => id !== lookId) : [...get().lookbook, lookId],
        });
      },
      setCartOpen: (open) => set({ cartOpen: open }),
      placeOrder: (info) => {
        const id = `AU-${Date.now().toString(36).toUpperCase()}`;
        set({
          lastOrder: { ...info, id, createdAt: new Date().toISOString() },
          cart: [],
          stylistNote: false,
          cartOpen: false,
        });
        return id;
      },
      clearCart: () => set({ cart: [], stylistNote: false }),
    }),
    {
      name: "aurel-atelier",
      partialize: (s) => ({
        sizeByProduct: s.sizeByProduct,
        cart: s.cart,
        member: s.member,
        stylistNote: s.stylistNote,
        lookbook: s.lookbook,
        lastOrder: s.lastOrder,
      }),
    },
  ),
);
