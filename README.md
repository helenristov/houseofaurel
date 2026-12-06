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

## Why come in

| | |
|---|---|
| **One figure, several houses** | A skirt from one rack, shoes from another, a jewel on top. Seen together before anyone spends. |
| **On a muse, or on you** | Isla wears the look. Or you load a photograph and the same pieces are fitted to you. |
| **The rack, or the open web** | Search the salon, or name something that is not on it. A real product page can be pinned and tried on. |
| **The buy stays with the seller** | The button opens the shop that owns the piece. Aurel does not take the card for Chanel, Dior, Saint Laurent, Cartier, or Van Cleef & Arpels. |
| **House charms stay drawings** | Aurel Amulets can be worn in the studio. They are marked virtual, and they are not for sale. |

## How it can earn

The salon is the introduction. The sale happens elsewhere. Commission is possible only where a brand runs a programme and has accepted this site. Those tracked links are not switched on yet.

| Path | What pays | What does not |
|---|---|---|
| **Affiliate, one brand at a time** | A programme such as Awin. BABEYOND is the first fit already on the rack: about 12% of a sale, for 30 days after the click, once Awin and BABEYOND both approve the public site. Other Awin brands are separate applications. | Chanel, Dior, Saint Laurent, Cartier, and Van Cleef & Arpels. They do not pay for a link. |
| **A multi-brand luxury shop, later** | A retailer that stocks the houses and runs its own programme. Mytheresa pays roughly 5% to 10%, on CJ or Rakuten, not on Awin, and only when the link is their product page. | Cloaking a house address. The link has to be the retailer’s own page. |
| **Goods the house actually makes** | Aurel pieces, once they are real objects, sold through a Shopify store this site sends shoppers to. | Listing a house’s clothes in that store. The photographs are not a license to sell them. |

A studio fee, charged for the fitting itself, can sit beside the commissions. It does not depend on a brand saying yes. It is not turned on.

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

**`dressMuse`** — `src/lib/try-on.ts`. The fitting, drawn below. The browser never calls the image model itself.

Slots are one piece per category: `dress`, `outer`, `top`, `bottom`, `shoes`, `extra`. Six pieces is the cap.

---

## The fitting

This is not a body scan and not a sewing pattern. A photograph goes in. A new photograph of that same person, in the pinned clothes, comes back.

```mermaid
flowchart TB
  muse["Isla, or the photo you loaded"] --> person["Person, as a data URL"]
  pins["Pinned pieces, six at most"] --> words["Words: category, name, color, fabric"]
  pins --> pics["Garment pictures, four at most"]
  person --> edit["grok-imagine-image-2.0"]
  words --> edit
  pics --> edit
  edit --> copy["Server copies the result"]
  copy --> cache["Cache: this muse, these piece ids"]
  cache --> portrait["The portrait in the studio"]
```

Pinning a rack piece does not call the model. The fitting runs when you ask to see it on the muse, and on its own when one of the pieces came from a web search. The same mix is not generated twice.

On the server, `dressMuse` refuses anything that is not Isla’s file or a data-URL photo, and it refuses a photo larger than about 2.8 MB. Isla is read from `public/images/muses/`. `node:path` stays inside that handler, so it never lands in the browser bundle. Garment pictures have to be between 1 KB and 1.8 MB.

Two calls, one model, `https://api.x.ai/v1/images/edits`.

| What arrived | What is sent |
|---|---|
| Garment pictures loaded | A multi-image edit. The first image is the person. The rest are the pieces. |
| No garment pictures | A single-image edit. The clothes are described in text only. |

The prompt keeps the face, hair, skin, body, pose, framing, and background, and it forbids extra people, text, logos, and monograms. The model often answers with a temporary URL. The server downloads it and returns a data URL, so the portrait does not depend on that host staying up.

It can still miss. A face can drift, a print can change, a sleeve can land wrong. Nothing in the path knows a measurement.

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
