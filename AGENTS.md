# Olivia Kitchen — Project Guide

## Architecture

This is a single-page private-chef marketing website, built with TanStack Start, React 19, TypeScript, and Vite and deployed on Vercel through the Nitro plugin. It is not an ecommerce application. There is no runtime AI, authentication, or custom database.

## Key directories

- `src/components/Landing.tsx`: the complete landing page, mobile navigation, gallery filtering (all / starters & mains / desserts), gallery lightbox, and inquiry form. It takes a `language` prop.
- `src/routes/index.tsx` (Hebrew), `en.tsx`, `ru.tsx`: one route per language (`/` (Hebrew, default), `/en`, `/ru`), each rendering `Landing` with its own SEO head from `seoHead` in `src/lib/content.ts`. The language switcher links between these routes.
- `src/components/Sections.tsx`: shared kashrut, service-area and FAQ sections used by the landing page and the Hebrew local pages.
- `src/components/LocalPage.tsx` and the local routes `haifa.tsx`, `north.tsx` (Hebrew: `/haifa`, `/north`), `en_.haifa.tsx`, `en_.north.tsx` (`/en/haifa`, `/en/north`), `ru_.haifa.tsx`, `ru_.north.tsx` (`/ru/haifa`, `/ru/north`): local SEO pages in three languages, each with its head from `localSeoHead(key, language)`. The `_` after `en`/`ru` keeps them from nesting under the landing routes. Copy lives in `localPages` in `src/lib/content.ts`; keep the six sitemap entries in step with it.
- `src/routes/kniga.tsx`, `src/components/RecipeBook.tsx`, `src/lib/book.ts`, `src/lib/book-types.ts`, `src/server/book-auth.ts`, `src/server/book-data.ts`: private illustrated recipe book at `/kniga` for the owner only. The password is the `RECIPE_BOOK_PASSWORD` environment variable on Vercel and never goes in code. `book.ts` holds server functions (login, logout, read) that check an HMAC-signed httpOnly cookie, and `book-data.ts` (recipes and hand-drawn SVG illustrations as strings) is only imported dynamically inside those handlers so it stays out of the client bundle. The route is `noindex`, has no link, and stays out of the sitemap and robots.txt. Recipes are added by the owner through the assistant; each recipe needs its own bright watercolor-and-ink SVG illustration in the same style.
- `src/routes/__root.tsx`: HTML shell, stylesheet import, favicon, and `lang`/`dir` derived from the path. Do not add an Open Graph image; the hosting platform supplies it.
- `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`: search engine and AI crawler files (keep llms.txt facts in step with the site); update the sitemap when adding a route, and keep its image list for `/` in step with `galleryPhotos` and its `video:video` entries in step with `videoClips`.
- `src/lib/content.ts`: all English, Hebrew, and Russian copy plus email and WhatsApp configuration.
- `src/styles.css`: responsive editorial design, olive/cream theme tokens, typography, RTL handling, motion, and reduced-motion preferences.
- `public/img/`: real photographs of Olivia's dishes (webp only), processed to the site style with the photographer's JonathanKrav mark in the bottom-right corner. Gallery files come in a full size and a `-sm` size; `hero`, `israeli`, `italian` and `azerbaijani` are the hero and cuisine-card crops. The gallery list, groups (`savoury`, `desserts`) and per-language captions live in `galleryPhotos` in `src/lib/content.ts`. Images are served as static files from `/img/`.
- `scripts/generate-images.mjs`: optional, manually invoked static-image generation utility using Netlify AI Gateway. Never run during a build.

## Conventions

Use typed React functions and hooks, descriptive names, and type-only imports where applicable. Keep the English, Hebrew, and Russian copy objects aligned. Hebrew sets document `lang` and `dir`; use CSS logical properties where layout should follow language direction. The brand wordmark stays in Latin characters.

Maintain the cream, olive, and warm photographic design. Prefer existing CSS tokens and semantic components over adding dependencies. Support keyboard focus, native dialog dismissal, native form validation, and reduced-motion preferences.

## Contact handling

The inquiry form posts JSON to FormSubmit (`https://formsubmit.co/ajax/<contact.email>`) from `handleSubmit`. Preserve the `_honey` honeypot and the `_subject` hidden input. FormSubmit sends an activation email to `chef@olivia.kitchen` on the first submission, so do not claim email delivery works before the owner has activated it and a test inquiry has arrived. Do not store inquiries in local files or client-side state as persistence.

`contact.phone` and `contact.phoneE164` hold the call number supplied by the owner, shown in the contacts section and footers and used for the `tel:` links and structured data. `contact.whatsappNumber` holds the number supplied by the owner; the chat link strips non-digits before building the `wa.me` URL. Never invent a telephone number, service location, chef portrait, or client testimonial.

## Branches and environments

`main` is production (olivia.kitchen, deployed by Vercel). `test` is the working branch and is served at olivia-kitchen-test.vercel.app. Make changes in `test`, review them there, and merge to `main` only after the owner approves.

## Workflow

Use pnpm for dependency management. Local development is `pnpm dev`. During agent-runner tasks, do not run build, dev-server, TypeScript-check, or test commands; automatic deployment validates the project. Never inspect `.git` or print credentials. No inline code comments unless requested.

- Contact form notifications: the form sends the request to formsubmit (email) and, in parallel, to the notifyRequest server fn in src/lib/notify.ts, which messages Telegram via src/server/telegram.ts. Env vars TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set only by the owner in Vercel; never put them in code or chat. Without them the notification is silently skipped.

- Private page /orders (src/routes/orders.tsx, src/components/Orders.tsx): order history with status, cost, dishware, other costs (+ note), revenue, auto profit (revenue minus cost, dishware and other), proposed menu and final menu as checklists from the site menu (final follows proposed until edited by hand; extra custom dishes allowed), two notes fields, a general order note, a period filter by event date (totals and Excel follow what is shown), a confirmed guest count that follows the client's number until edited and a hand-written .xlsx export (src/lib/xlsx.ts, no dependencies). Storage is Upstash Redis over REST (env KV_REST_API_URL/KV_REST_API_TOKEN or UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN); password is ORDERS_PASSWORD, falling back to RECIPE_BOOK_PASSWORD. The page is noindex, unlinked and not in the sitemap. Site form submissions are saved by notifyRequest in src/lib/notify.ts.

- Analytics: Vercel Web Analytics through the script tags in src/routes/__root.tsx (no npm package, public pages only; it must also be enabled in the Vercel project). Landing remembers the visit origin (utm_source/medium/campaign or referrer host) in sessionStorage and sends it as the `origin` field with a request; Telegram, email and the stored order show it as «Откуда пришёл».

- Menu section (MenuSection in src/components/Sections.tsx, `menu` in `sections` of src/lib/content.ts, all three languages): dishes by category as text. The owner approves the dish list; keep the three languages aligned. No «ручной работы» promises and no pork. Seafood is fine in the non-kosher option.

- Orders backup and keepalive: GET /api/orders-backup (src/routes/api.orders-backup.ts, src/server/orders-backup.ts) runs weekly from the Vercel cron in vercel.json, reads the database (keeps the free Upstash database active) and emails the Excel of all orders through Resend, at most once per six days. If CRON_SECRET is set in Vercel the route requires it. Cron runs only on production (main).
- Wording rule: never describe cooking at the client's home or on site (no "at your home", "comes to cook", grill). Say the chef prepares the table or the menu for the event.
- Hero live photo: src/components/live-photo (WebGL steam, glints) drawn over the hero image via LivePhoto.tsx, depth mask public/img/hero-depth.jpg (fits only the hero photo; change both together). Falls back to the plain photo with reduced motion or no WebGL.

- `/shopping/$orderId` (private, noindex): shopping list built from the order's final or proposed menu and `/dishes` recipes (portions = ceil(guests / people-per-portion)); checked items, actual sum and archive state are stored in `order.shopping`. Orders have buttons for Excel download and Excel by email.

- `/boom/$orderId` only redirects to `/shopping/$orderId?shop=boom`. The handwritten Boom list of an order still lives in `order.boom` (items, marks, `qty`, `price` per unit, `receipts`, `total` = their sum); for Boris (2027-01-02) it comes from src/server/seed/boris-boom.ts until the first save. Photos of items and receipts of every store (src/components/BoomPhoto.tsx, ShopReceipts.tsx, shrunk in the browser to 1200 / 2400 px JPEG) live in the Redis hash `order_boom_img:<orderId>`, outside the order record and the Excel backup, and are removed with the order. Field ids: the item id for Boom and hand-added items, `r-<hash of the line key>` for recipe lines, `<receiptId>-…` for receipts. A receipt is `{id, date, no, sum}` with id `receipt-<time>` (Boom) or `rcpt-<storeId>--<time>`; its shown name is `Store_DD/MM/YYYY_N`, N runs through the whole order per store regardless of the date and is fixed when created. Boom keeps the sums in `boom.receipts` and the rest in `boom.slips`; entries without a slip are old ones and own the photos that match no receipt.

- Shopping categories and stores: `/shopping/$orderId` is the one combined list of an order: recipe ingredients, hand-added items (`order.shopping.extra`) and the Boom items (`order.boom`). Every item has two labels, kept in the Redis hash `shop_tags` by normalized item name and shared by all orders (`boom:` prefix for Boom items): the kind (`food` / `produce` = fresh vegetables, fruit and herbs / `dishware`), set by the Gemini agent (`classifyItems` in src/server/shops-store.ts, GEMINI_API_KEY) for names it has not seen, and the store, `null` meaning the default store of that kind. Labels changed by hand are never overwritten by the agent. Items can be renamed («Изменить»): hand-added ones in `extra`, recipe lines through `order.shopping.names` (recipe itself unchanged), Boom items in `order.boom`; hand-set labels move to the new name (`carryTag`). Stores and default stores per kind are edited at `/app/shops` (src/components/ShopsPage.tsx) and stored in `shop_settings`. Choosing a store opens its own view: quantity × price per unit (г and мл are priced per кг and л), item photos, receipt photos and receipt sums; prices and quantities typed over recipe lines are in `order.shopping.prices` / `qtys`, receipts in `order.shopping.receipts[storeId]` (Boom: `order.boom.receipts`). All changes go as small `shopEdits` patches merged by `applyShopEdits` (src/lib/shop-edits.ts, used in the browser and on the server), so two phones do not overwrite each other; unsent edits wait in localStorage `shop-edits:<orderId>`.
