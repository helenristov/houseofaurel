<p align="center">
  <img src="public/og.jpg" alt="Aurel — a woman in a dusty-rose beaded dress, gold at the throat, ice-blue heels" width="100%">
</p>

<h1 align="center">AUREL</h1>

<p align="center">
  <strong>COME IN. THE NIGHT IS NOT DRESSED YET.</strong>
</p>

<p align="center">
  A virtual salon. Borrow a skirt from one house and the shoes from another.<br>
  See it on a muse, or on you. Then follow the thread to the real piece.
</p>

---

## The rooms

| | |
|---|---|
| **The door** | Name the hour, the weather, the trouble. The stylist answers with a look, not a feed. |
| **The studio** | Pin a dress, drop a coat, keep the shoes. Dress Isla, or load your own photograph. |
| **The rack** | Chanel, Dior, Saint Laurent, Cartier, Van Cleef & Arpels, BABEYOND. |
| **The house charms** | Aurel Amulets. Drawn here. Marked *virtual design*. Not for sale. |
| **The bag** | A look, held. House pieces open on the house’s own site. Aurel does not take the payment. |

---

## What this is

A fitting room with a point of view.

The couture on the rack is editorial. Each of those pieces opens on the site that actually sells it. The photographs are studio stand-ins, not the houses’ own pictures. The amulets — the eye, the horn, the clover, the mirror, the lotus, the swan — stay in the salon.

Search the floor, or search anywhere. If the web returns a real product page, you can pin it and try it on. Buying still happens at the shop that owns it.

---

## Run it

```bash
npm install
npm run dev
```

The salon listens on [http://127.0.0.1:8080](http://127.0.0.1:8080).

```bash
npm run typecheck   # tsc --noEmit
npm test            # node:test
npm run build       # vite build, then db:migrate
```

`XAI_API_KEY` is read only on the server. Without it, the stylist falls back to a local match against the rack, and try-on and web search refuse. The key never ships to the browser.

---

## Stack

| | |
|---|---|
| App | [TanStack Start](https://tanstack.com/start) on React 19, Vite 8, Nitro |
| Style | Tailwind CSS 4 |
| State | Zustand, in the browser. The bag, the pinned slots, and the muse photo live there. |
| Catalog | A typed module, `src/lib/catalog.ts`. No product database. |
| Data | PGLite, used by the auth scaffold. The rack does not query it. |
| Models | xAI. Stylist, web search, and the fitting image. |

```mermaid
flowchart LR
  visitor["Visitor"] --> door["/ door"]
  visitor --> studio["/studio"]
  visitor --> shop["/shop"]

  door --> findLook["findLook"]
  door --> searchWeb["searchWeb"]
  studio --> bag["Zustand bag and slots"]
  studio --> dress["dressMuse"]
  shop --> catalog["catalog.ts"]

  findLook --> catalog
  findLook --> chat["grok-4.5"]
  findLook --> local["localSearch"]
  searchWeb --> web["grok-4.7 plus web search"]
  dress --> photos["public images"]
  dress --> imagine["grok-imagine-image"]
  bag --> houses["House product pages"]
```

The browser holds the bag. The server holds the key. A house page is where the money changes hands.

Routes:

| Path | What it is |
|---|---|
| `/` | The door. A prompt for the rack, and a second field that searches the web. |
| `/studio` | The fitting room. Pin pieces, dress the muse, add the look to the bag. |
| `/shop` | The rack, filterable by house. |
| `/shop/$id` | One piece. External houses link out. Aurel pieces do not. |
| `/checkout` | Three endings: a house handoff, a virtual-design notice, or a preview order. |

---

## How a look is made

Three server functions, all `createServerFn({ method: "POST" })`. The browser never calls xAI itself.

**`findLook`** — `src/lib/stylist.ts`. The prompt on the door. Sends the catalog digest to `grok-4.5` at `https://api.x.ai/v1/chat/completions` and asks for product ids that already exist. Unknown ids are dropped. If the key is missing, or the call fails, `localSearch` answers from the rack.

**`searchWeb`** — `src/lib/find-online.ts`. The “search anywhere” field. Calls `grok-4.7` at `https://api.x.ai/v1/responses` with the `web_search` tool, then keeps a URL only if it appeared in the tool output and looks like a single product page. At most four pieces.

**`dressMuse`** — `src/lib/try-on.ts`. The person plus up to four garments go to `grok-imagine-image-2.0` at `https://api.x.ai/v1/images/edits`. House photos are read from `public/` on the server and sent as data URLs, so `node:path` stays inside the handler and out of the client bundle. The returned image is fetched and stored as a data URL before the portrait updates. External image hosts are not left as the `<img>` src.

Slots are one piece per category: `dress`, `outer`, `top`, `bottom`, `shoes`, `extra`. Six pieces is the cap.

---

## What a product is

Each piece in `PRODUCTS` carries `designer`, `wardrobeId`, `productUrl`, `price`, `image`, `category`, and sizes.

`isOutside(url)` is true when `productUrl` starts with `http`. Those lines hand off. The bag names the actual houses and links to their product pages. Aurel does not charge or ship them.

`isVirtual` is an Aurel piece, or any URL that is not external. The amulets use internal paths such as `/shop/amulet-lotus`. The bag then says they are not for sale, and checkout does not open a house.

`src/lib/pricing.ts` treats a bag as `handedOff` only when every line is external, and `virtualOnly` only when none of them are. A mixed bag takes the preview checkout path.

---

<p align="center">
  <em>Ivory, ink, and a little gold. The door is open.</em>
</p>
