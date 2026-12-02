# PK Apparel retail shop

www.retail.pkapparel.com: the online shop for customers in Pakistan, their accounts and cart, and the staff admin panel.
It is built with Next.js 16.4 (App Router, TypeScript, Tailwind CSS v4, shadcn/ui) with Cache Components.

It is a project of its own. **All data comes from the retail API** (the `pkapparel-retail-apis` repository). It shares nothing with the wholesale website or its API.
This app calls the API only from its server, through `lib/api.ts`, sending the shared client key, so the API address and key never reach browsers.

The plan, decisions and open questions are in [PLAN.md](PLAN.md). Deploying and launching: [LAUNCH.md](LAUNCH.md).

## Requirements

- **Node.js 20.9+**
- **The retail API,** running and reachable at `API_URL`.

## Set up locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Start the API, then run `npm run dev`.
4. Open http://localhost:3000.
   - The admin panel is at `/admin`. The first staff account is made in the API repository with `php bin/create-staff.php`; staff add the others under *Staff accounts*.

## Commands

| Task | Command |
|---|---|
| Development server | `npm run dev` |
| Type-check | `npx tsc --noEmit` (after adding routes, run `npx next typegen` first) |
| Lint | `npm run lint` |
| Production build | `npm run build` |
| Run the production build | `npm start` |

## Configuration (`.env.local`)

`.env.local` holds secrets, so it is never committed. The template is `.env.example`.

| Variable | Meaning |
|---|---|
| `API_URL` | Where the retail API runs: `https://retail-api.pkapparel.com`, or `http://127.0.0.1:8090` locally. Also where `/uploads/*` (product photos) is passed on to, fixed at build time: rebuild after changing it. |
| `API_CLIENT_KEY` | Must equal `CLIENT_KEY` in the API's `.env` |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site, used for canonical URLs and Open Graph |
| `SITE_INDEXABLE` | `true` only on the live site after launch. Otherwise every page is `noindex` and `robots.txt` blocks crawlers. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4: the measurement ID of the shop's web stream (`G-…`). Empty: no analytics. Rebuild after changing it. |

## How it works

- **Brand:** the PK Apparel logo (`components/brand/logo.tsx`) and the design tokens in `app/globals.css` ("Indigo & Stitch": brand blue, denim, stitch orange, cotton) are the same as pkapparel.com.
- **Security headers** (`next.config.ts`): a Content-Security-Policy without per-request nonces, so pages stay static. Everything loads from this domain, except Google Analytics when `NEXT_PUBLIC_GA_ID` is set (its addresses are then added); adding another third-party script, font, frame or payment page means adding it to the policy. On an `https://` site URL, also HSTS (one year) and `upgrade-insecure-requests`.
- **The shop (`app/(shop)`):**
  - Pages: the home page (`/`), a department (`/men`), a category in it (`/men/jeans-pants`), a product (`/products/{slug}`, with `?color=` for a colour) and search (`/search?q=`).
  - The menus show the departments and categories that have products in the shop (`GET /v1/shop/sections`); a category without products in a department has no page there (404).
  - Prices are shown as `Rs 2,450` (`formatPrice`, from paisa). Product pages only show whether a size is in stock; the cart says how many are left when someone asks for more.
  - **Filters** (`components/shop/product-browser.tsx`): sizes in stock, fit, and a sort (newest, or by price). They run in the browser on the page's products and are kept in the address (`?size=30,32&fit=Slim&sort=price-asc`), so the pages themselves stay static. Sold-out products come last.
  - **Caching:** shop data is cached with `"use cache"`, `cacheLife("max")` and the tag `catalog` (`lib/catalog.ts`); the site settings with the tag `site` (`lib/site.ts`); the home page's banners with the tag `banners` (`lib/banners.ts`). A new or hidden review refreshes `catalog` too. API calls themselves are never kept in Next.js's separate fetch cache (`cache: "no-store"` in `lib/api.ts`), which outlives builds: the `use cache` functions are the only cache, so a refreshed tag always means fresh data. Every admin change to the catalog (products, colours, stock, departments, categories, size charts) calls `updateTag("catalog")`, saving Company & delivery `updateTag("site")`, so the next visitor gets the new version.
  - Department, category and product pages set `ensureStatic = "navigation"` (always served complete, never a fallback shell with old content) and `instant = false` (the address is read before anything streams, so a 404 keeps its status). Their `generateStaticParams` must return at least one address: with no products yet, it returns one that is not a page (`none-yet`, shown as "not found"), and real pages are made on their first visit.
  - **Product photos** are served on this domain at `/uploads/...`: a rewrite in `next.config.ts` passes them on to the API.
  - **Information pages** (owner decision 2026-12-02: standard texts): `/delivery`, `/returns`, `/faq`, `/contact`, `/privacy`, `/terms` (`components/content`). They read the company, contact and delivery details from the API's settings, so the charges and contacts they quote are always the ones in the admin. The footer links them; checkout and signup link the terms.
  - **For search engines:** `/sitemap.xml` (`app/sitemap.ts`: the home page, departments, categories, products and the information pages) and `robots.txt` (`app/robots.ts`; everything is blocked until `SITE_INDEXABLE=true`, then accounts, cart, checkout, orders and the admin stay out). Structured data (`lib/structured-data.ts`): products with price, stock, rating, reviews, delivery and returns, and breadcrumbs on product pages; the organisation and the site's search on the home page.
- **Customer accounts and cart** (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/account/*`, `/cart`; owner decisions 2026-12-02: email and password, and ordering without an account):
  - **Cookies:** `pk_session` is the customer's login token (HttpOnly, 30 days). `pk_cart` identifies a guest's cart (HttpOnly); the API merges it into the account at signup and login. `pk_ui` is display-only (logged in, pieces in the cart): the static header reads it in the browser (`components/layout/account-links.tsx`), and it holds nothing secret.
  - **Data access:** `lib/account/session.ts` is the only way account and cart pages reach the API. A rejected login goes through `/account/session-ended`, which clears the cookies.
  - **Login required:** `proxy.ts` sends visitors without `pk_session` from `/account` to the login page (with `?next=`).
  - **Forms** use `<ActionForm>` (`components/forms/action-form.tsx`, the public counterpart of the admin's `<AdminForm>`); server actions live in `lib/account/actions`. The signup form has a hidden trap field and refuses forms sent within 3 seconds of the first keystroke.
  - **The email confirmation link** (`/verify-email?token=…`) is a route handler that confirms the address and redirects. Until then the account page shows a banner with "Send a new link". Nothing is blocked meanwhile.
  - **Adding to the cart** (product page, `components/shop/add-to-cart.tsx`): one piece of the chosen colour and size; the API refuses more than the stock. The cart page (`components/account/cart-view.tsx`) changes quantities, marks lines whose stock or product changed (with a one-click fix), and shows the delivery charge and total.
- **Checkout and orders** (owner decisions 2026-12-02: cash on delivery only, no tax; guests can order with an email address):
  - `/checkout` (`components/account/checkout-form.tsx`, action `lib/account/actions/checkout.ts`): a customer picks a saved address or enters one (saved when ticked); a guest enters one and an email address. Placing the order refreshes the shop's pages (`updateTag("catalog")`: stock changed) and opens the order's page.
  - `/orders/{orderNo}?key=…`: an order's page without an account, as linked from the order email; right after checkout it thanks the customer and offers a guest an account with the same details (`/signup?email=…&name=…`).
  - `/account/orders` and `/account/orders/{orderNo}`: a customer's orders, including their guest orders once they confirmed their email address. `components/account/order-view.tsx` shows an order on both pages: where it is (placed, packed, shipped with the courier and tracking number, delivered; or cancelled, or back undelivered), what was ordered, and its returns.
  - **Cancelling and returns** (`components/account/order-actions.tsx`, actions `lib/account/actions/orders.ts`; owner decision 2026-12-02: 7 days, refunds by JazzCash or Easypaisa): the customer can cancel until the order is packed, and ask to return pieces until 7 days after delivery (which pieces, why, and the mobile number and name of the JazzCash or Easypaisa account). On a guest's page the actions send the key from the address; on the account's page they go through the customer's login.
- **Marketing** (owner decisions 2026-12-02, question 22: all at launch):
  - **Sale prices:** `components/shop/price.tsx` shows the sale price with the regular one struck through; cards get a "Sale" badge, product pages the percentage off, and lists an "On sale" filter (`?sale=1`). Staff set the sale price on the product's page.
  - **Discount codes** are typed in the cart (`components/account/cart-summary.tsx`, actions in `lib/account/actions/cart.ts`); the cart and checkout show the discount, free delivery, and "Add Rs … more for free delivery".
  - **Reviews:** a delivered order's page offers "Review your pieces" (`components/account/review-form.tsx`): stars, title, text and up to 3 photos, shrunk in the browser (`lib/prepare-image.ts`) and sent by `lib/account/actions/reviews.ts`. Product pages show the rating and reviews (`components/shop/product-reviews.tsx`).
  - **Wishlist** (accounts only): the heart on cards and product pages (`components/shop/wishlist-button.tsx`); guests are sent to the login page. The saved slugs come from `/api/wishlist` once per page load (`lib/account/wishlist-store.ts`), since the pages are static. The list is at `/account/wishlist`.
  - **Back in stock:** a sold-out size can be chosen on a product page; it offers "Email me when it's back" (`components/shop/back-in-stock.tsx`).
  - **Newsletter:** the footer's sign-up (`components/layout/newsletter-form.tsx`); the confirmation link `/newsletter/confirm?token=…` (a route handler) leads to `/newsletter`. `/newsletter/unsubscribe?token=…` unsubscribes with a button (mail scanners only open links), and mail apps' own unsubscribe button posts to `/newsletter/unsubscribe/one-click?token=…`.
  - **Banners:** the first banner fills the top of the home page; the others show below it as tiles. Without banners, the home page shows its own welcome text.
  - **Google Analytics 4** (question 23; `components/analytics/google-analytics.tsx`): on the shop's pages only, never in the admin, and only when `NEXT_PUBLIC_GA_ID` is set. GA counts page views itself; `lib/analytics.ts` adds the e-commerce events `view_item`, `add_to_cart`, `add_to_wishlist`, `begin_checkout` and `purchase` (on the order's page right after checkout). There is no cookie banner.
- **Admin panel (`app/admin`, owner decision 2026-12-01: on this site at `/admin`):**
  - Every staff account can use every part of the admin (owner decision 2026-12-01): there are no roles.
  - Staff log in with their API account. The login token is kept in the HttpOnly cookie `pk_admin` (path `/admin`, 7 days).
  - `proxy.ts` sends visitors without that cookie to the login page, keeping the page they asked for in `?next=`.
  - The API checks the token on every request. `lib/admin/session.ts` is the only way admin pages reach the API. When it rejects the token, `/admin/session-ended` clears the cookie and shows the login page with "Your session has ended".
  - Forms use `<AdminForm>` (`components/admin/form.tsx`), which runs a server action from `lib/admin/actions` and shows the API's field errors next to the fields.
  - **Staff accounts:** adding an account or making a new password shows a generated password once. Switching an account off, or a new password, logs that person out everywhere. Nobody can switch off their own account.
  - **Company & delivery** (`/admin/settings`): the delivery charge, the company's details, and how customers reach the shop (shown in the shop's footer and emails).
  - **Products** (`/admin/products`): a new product is a draft. On its page: its colours with photos (`components/admin/color-manager.tsx`; photos are shrunk in the browser, then uploaded one by one through the `uploadImage` server action), its stock per colour and size with the latest changes (`components/admin/stock-panel.tsx`), and its details, sizes, size chart, price and status (`components/admin/product-form.tsx`).
  - **Categories** (`/admin/categories`): departments and categories, with the kind of garment that gives a category's products their details and sizes.
  - **Size charts** (`/admin/size-charts`): shown as the size guide on the product pages that use them.
  - **Dashboard** (`/admin`): what is waiting for the shop (orders to pack and to ship, parcels with the courier, return requests, refunds to send), each tile opening its list, and the oldest orders waiting to be packed.
  - **Orders** (`/admin/orders`, by status and searched by order number, name, phone or email): on an order's page (`components/admin/order-actions.tsx`, actions `lib/admin/actions/orders.ts`) its next steps, each confirmed in a dialog: packed, shipped (courier, suggested from a list or typed, and tracking number), delivered, came back undelivered, cancelled (with a reason shown to the customer). Below: its returns with their next step, and its history with notes for staff. Cancelled and undelivered orders and received returns put their pieces back in stock and refresh the shop (`updateTag("catalog")`).
  - **Print invoice** (`/admin/print/orders/{id}`, outside the admin frame so only the invoice prints, A4): the shop's details, the delivery address, the pieces, the cash to collect, and how to return pieces. It goes in the parcel.
  - **Returns** (`/admin/returns`): every return request by status; each is handled on its order's page: approve (the note suggests the company's address from *Company & delivery*) or reject with a reason, mark the pieces received, then send the refund by JazzCash or Easypaisa and record the amount (the pieces' value to start with) and the transaction ID.
  - **Customers** (`/admin/customers`): accounts with their orders; block (logs the account out everywhere and stops its logins) or unblock.
  - **Reports** (`/admin/reports`, last 7, 30 or 90 days): orders, their value and average, discounts given, delivered orders and the cash collected, cancelled and undelivered orders, refunds, orders by day, best sellers, cities, sizes running low, and sold-out sizes customers wait for.
  - **Marketing** (`lib/admin/actions/marketing.ts`): *Discount codes* (`/admin/discounts`), *Banners* (`/admin/banners`, images uploaded like product photos), *Newsletter* (`/admin/newsletter`: subscribers, drafts, a test to yourself, sending, and the emails-an-hour budget) and *Reviews* (`/admin/reviews`: hide or show). The sale price is on the product's page, free delivery under *Company & delivery*.
- **Next.js 16 differs from older versions:** `proxy.ts` instead of middleware, Cache Components, `revalidateTag(tag, "max")`. Read the bundled docs in `node_modules/next/dist/docs/` before changing framework-level code (see `AGENTS.md`).

| Folder | What it contains |
|---|---|
| `app/` | `(shop)/` the shop's pages; `admin/` the admin panel (`(panel)/` is everything behind the login in the admin frame, `print/` printable pages) |
| `components/` | `ui/` (shadcn), `brand/` (the logo), `layout/` (header, menus, footer), `shop/`, `forms/`, `account/`, `admin/` |
| `lib/` | API client, shop data and helpers, form helpers; `account/` and `admin/` hold the sessions, types and server actions of the customer account and of the admin |
