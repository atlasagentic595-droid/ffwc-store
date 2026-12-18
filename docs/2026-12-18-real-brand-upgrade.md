# Real-brand upgrade (Ronan, 2026-12-18)

**Intent:** the store must read as a real brand, not print-on-demand. Approved by Ronan 2026-12-18
("just add to the product line up and yes get to work" — keep all 9 existing products, add new ones).

**Goals:** design variety (not one emblem centered on everything), on-model photography for every
apparel piece, multi-image product pages, editorial homepage sections, 6 new products.
**Non-goals:** no platform change (GitHub Pages + Shopify/Printful stays), no price changes to
existing products, Blitz collab stays "coming soon" (fulfillment still unsolved).
**Anti-goals:** fake reviews or invented credentials; visible AI tells in photography; "printed on
demand" language anywhere on the page.

**New products** (each needs: print file → Printful build → Shopify sync → variant id in
data/shopify.js → catalog + CATS):
| SKU | Product | Printful base | Design |
|---|---|---|---|
| WC-JERSEY | Replica Game Jersey | AOP sports jersey | emblem chest, wordmark upper back |
| WC-SHORT | Mesh Game Shorts | AOP athletic shorts | small emblem left leg |
| WC-CREW | Champs Crewneck | Gildan 18000 sport grey | wordmark band chest |
| WC-DRIFIT | Performance Tee | performance crew, navy | emblem center |
| WC-LS | Long-Sleeve Tee | Gildan 2400 white | small chest crest + big back emblem |
| WC-YHOOD | Youth Hoodie | Gildan 18500B navy | full-color emblem chest |

**Photography system (Higgsfield nano_banana_2, 2K):** consistent beige-studio flats for the grid;
on-model editorial (golden hour field / clean court) for every apparel piece; back views where the
design differs; fabric/print detail crops; 2 new lookbook figures; on-model category tiles.
Every model shot carries the proven block: "85mm f/2, visible pores, head in correct proportion to
body, hats properly fitted and sized, no doll-like features" + "no brand logos or trademarks
anywhere, plain unbranded footwear". Reread every garment for invented text; regenerate offenders.

**Homepage:** drop PRINTED ON DEMAND from the ticker; add "The Championship" story band (Orlando,
ESPN Wide World of Sports, every year); best-sellers row shown on models; multi-image PDPs
(flat / model / back / detail) via the existing colors[].images[] galleries.

**Approach considered and dropped:** full redesign/new theme — the frame, checkout and drops system
are good and live; the POD feel comes from assortment, imagery and copy, so upgrade in place.

**Process:** build + audit locally (file-pair check, full browser click-through, console clean,
phone width), ONE push at the end, screenshots to Ronan after.
