# PK Apparel retail shop: plan

An online shop selling PK Apparel's products piece by piece to customers in Pakistan. It is a project of its own:
it shares no database, API or accounts with the wholesale website (pkapparel.com) or its API. The one link: pkapparel.com
sends visitors from Pakistan to this shop (decision 28).

Last updated 2026-12-06.

## Decisions

| # | Topic | Decision |
|---|---|---|
| 1 | Customers | Pakistan only. Prices in Pakistani rupees (PKR). |
| 2 | Address | `www.retail.pkapparel.com` (owner, 2026-12-02); `retail.pkapparel.com` redirects to it |
| 2b | Admin address | `www.retail.pkapparel.com/admin`, in the same website |
| 3 | Brand | PK Apparel: the same name, logo and look as pkapparel.com |
| 4 | Projects | Two folders, each its own GitHub repository and deployment: `pkapparel-retail` (website, Vercel) and `pkapparel-retail-apis` (API) |
| 5 | Hosting | The API runs on the same hosting as the wholesale API, with its own database |
| 6 | Departments and categories | The same ones as the wholesale shop, entered as starting data in the retail database. After that, retail staff manage them in the retail admin. |
| 7 | Products | Added by staff in the retail admin. No import from the wholesale shop. |
| 8 | Staff logins | Separate from the wholesale admin |
| 9 | Customer accounts | Separate from wholesale buyer accounts |
| 10 | Sign-in | Email and password |
| 11 | Ordering without an account | Allowed; an account is offered afterwards |
| 12 | Payment | Cash on delivery only |
| 13 | Cash on delivery | No confirmation call (read as: no fee and no maximum order value either) |
| 14 | Couriers | Any courier. Staff type the courier (suggested from a list: TCS, Leopards, PostEx, Trax, M&P, Call Courier, BlueEx, Pakistan Post) and the tracking number; no bookings through the couriers' own systems. |
| 15 | Delivery charge | Rs 150 per order, changed by staff in the admin |
| 16 | Returns | Within 7 days of delivery, refunded by JazzCash or Easypaisa. Read as: refunds, no exchanges (a different size is a return and a new order). Staff send each refund by hand and record it; it starts at the returned pieces' price and staff can change it (e.g. to refund the delivery charge too). |
| 17 | Barcodes | Later, not now |
| 18 | Stock location | One stock, online sales only (no shops) |
| 19 | Sold-out sizes | Shown as sold out |
| 20 | Prices | One price per product, the same for every colour and size. Was/now sale prices belong to question 22. The price is what the customer pays. |
| 21 | Customer messages | Email only |
| 22 | Marketing at launch | All of them: discount codes, sale prices, free delivery above an amount, reviews with photos, wishlist, newsletter, back-in-stock alerts |
| 23 | Tracking | Google Analytics only (GA4), on the shop's pages, not the admin. No cookie banner. |
| 26 | Tax | None |
| 27 | Policy texts | Drafted by Claude, standard and professional: privacy, terms, delivery, returns and refunds, questions and answers, contact. They read the shop's own settings (company, contact, delivery charge), so they stay in step with the admin. |
| 24 | Staff roles | None: every staff account is an administrator and can use everything |
| 25 | Reports | "All necessary reports": for the last 7, 30 or 90 days, orders, their value and average, delivered orders and the cash collected, cancelled and undelivered orders, refunds; orders by day, best sellers, cities, sizes running low. The admin's dashboard shows what is waiting. |
| 28 | Links | The wholesale website sends visitors from Pakistan to this shop's home page (owner, 2026-12-02; until then Pakistan saw its "Not available" page). Otherwise nothing in another project links to this shop, and this shop does not call any other project. |
| 29 | Timeline | Launch as soon as the shop is complete: the owner deploys it (see `LAUNCH.md`), adds the products and opens it. |
| 30 | Starting code | Proven pieces of the wholesale code are copied once, only where needed, and then change independently. Nothing is shared or linked. |
| 31 | API address | `retail-api.pkapparel.com` |
| 32 | Emails and contact | The shop's emails come from its own mailbox, `retail@pkapparel.com` (owner, 2026-12-06; `order@pkapparel.com` before). Customers contact the wholesale website's phone and WhatsApp number (+92 3 000-911-000) and `retail@pkapparel.com`; staff can change both under Company & delivery. |
| 33 | Hosting location | Not a concern (cPanel hosting) |
| 34 | Home page texts | Kept as they are (“Made in our own factory in Lahore”, “Everyday clothing for men and women, delivered across Pakistan.”); banners replace them when staff add some. |
| 35 | Guest orders | Guests can order. They give an email address, so the order confirmation reaches them (the answer did not say; email is the only channel, question 21). |
| 36 | Reviews | Only buyers, from the order's page once it is delivered; shown at once, and staff can hide them |
| 37 | Newsletter | Written and sent from the retail admin, from the shop's address, in hourly batches (the owner chose this over a newsletter service, knowing bulk mail from the same mailbox can push order emails into spam) |
| 38 | Wishlist | Accounts only |
| 39 | Free delivery above an amount | Counted after the discount code |

Starting departments: Men, Women.
Starting categories: Jeans pants, Denim jackets, Jeans shorts, Cargo trousers, Chino pants, Denim skirts, T-shirts, Hoodies, Polo shirts.

## How it fits together

```
Customer's browser
      │
      ▼
www.retail.pkapparel.com         Next.js website on Vercel (pkapparel-retail)
  shop, /account, /admin         Calls the API only from its server, with a secret client key
      │
      ▼
retail-api.pkapparel.com         PHP 8.2 API on the hosting (pkapparel-retail-apis)
      │
      ▼
MySQL                            The retail database, separate from the wholesale database
```

- **Website:** Next.js 16.4 (App Router, TypeScript), Tailwind CSS v4, shadcn/ui, Cache Components. It started on 16.4.6, the release that fixes the security advisories reported for 16.4.0–16.4.4.
- **API:** plain PHP 8.2 without a framework, MySQL 8 or MariaDB 10.4, Composer.
- **Logins:** random tokens kept in HttpOnly cookies. The API stores only their hash.
- **Money:** whole numbers of paisa (rupees × 100), shown as `Rs 2,450`.
- **Times:** stored in UTC, shown in Pakistan time.

## What the shop will do

### Shop (www.retail.pkapparel.com)
- Home: banners, new arrivals, featured items, departments and categories
- Department and category pages: filters by size in stock and by fit, sorted by newest or by price. A colour filter is not built: colours are named freely (“Mid blue”, “Ice blue”), so it would need colour groups first.
- Product page: photos per colour, size picker showing what is in stock, size guide, details, reviews
- Search
- Cart: works without logging in, and is kept when the customer logs in
- Checkout and order confirmation
- Policy pages: privacy, terms, delivery, returns
- For Google: sitemap and product details in structured data (at launch, Phase 7)

### Customer dashboard (`/account`)
- Profile, password and saved addresses
- Orders with their status, courier and tracking number
- Cancel an order until it is packed; ask to return pieces within 7 days of delivery
- Wishlist, and reviews of delivered orders

### Staff admin (`www.retail.pkapparel.com/admin`)
- **Dashboard:** orders and returns waiting (sales and low stock are in the reports)
- **Orders:** status steps, a printed invoice for the parcel, courier and tracking number, cancellations, returns, refunds, notes
- **Products:** product → colours → sizes (each size of a colour has its own stock), photos, one price (sale prices: question 22)
- **Stock:** goods received, counted, damaged or lost, with history (built in Phase 2); returns come with orders; low-stock alerts later
- **Catalog settings:** departments and categories, size charts
- **Customers**, **discount codes**, **reviews** (shown at once; staff can hide them), **newsletter**
- **Content:** home page banners; policy pages and FAQs (Phase 7)
- **Settings:** delivery charges, payment methods, company details
- **Staff accounts** (everyone can use everything), **reports**

### Order steps
Placed → Packed → Shipped → Delivered (no confirmation call: owner decision 2026-12-02). An order can go straight from placed to shipped.
An order can be cancelled until it ships (by the customer until it is packed), or come back undelivered from the courier. Pieces of a delivered order can be returned within 7 days and are refunded.
Placing an order takes its pieces out of stock; cancelling and an undelivered parcel put them back, and so do returned pieces once they arrive.

## Database outline

The detailed tables are designed in each phase.

- **Catalog:** departments, categories, products, product colours, product images, size charts, variants (colour × size: stock; stock held for orders comes with checkout), stock movements
- **People:** customers, customer addresses, email links (confirm, reset), staff, login tokens
- **Buying:** carts, wishlists, orders, order lines, order history, payments, shipments, returns, refunds, discount codes, reviews
- **Site:** settings, pages, banners, FAQs

## Phases

Each phase ends with something that can be tried locally.

| Phase | What | Needs answers to |
|---|---|---|
| 0 | **Setup:** both projects created, copied foundations, the API's health check, the website's holding page | done locally on 2026-12-01; the owner's setup steps below are still to do |
| 1 | **Foundation:** staff login, staff accounts, admin layout, company and contact settings | done locally on 2026-12-01 |
| 2 | **Catalog and stock:** departments and categories (starting data), products, colours, photos, size charts, stock; the shop's browsing pages and search | done locally on 2026-12-02 |
| 3 | **Customer accounts and cart:** sign up, log in, confirm email, reset password, addresses, cart (the wishlist waits for question 22) | done locally on 2026-12-02 |
| 4 | **Checkout and orders:** delivery charge, cash on delivery, order emails, the customer's order pages, the admin's order list | done locally on 2026-12-02 |
| 5 | **Order handling in the admin:** order steps (packed, shipped, delivered, undelivered), cancelling (by staff, and by the customer before packing) with the stock put back, couriers, returns, refunds, a printable invoice, reports, the customers list, a daily job for clean-ups (e.g. old guest carts) | done locally on 2026-12-02 |
| 6 | **Marketing:** sale prices, discount codes, free delivery above an amount, reviews with photos, wishlist, newsletter, back-in-stock alerts, banners, Google Analytics | done locally on 2026-12-02 |
| 7 | **Launch:** policy pages, sitemap and structured data, full test orders, security review, launch checklist (`LAUNCH.md`) | done locally on 2026-12-02; the owner deploys with `LAUNCH.md` |

## Setup steps for the owner

`LAUNCH.md` has every step to deploy, set up and open the shop, in order. In short:

1. **GitHub:** create two empty private repositories, `pkapparel-retail` and `pkapparel-retail-apis`.
2. **Hosting (cPanel):**
   - the subdomain `retail-api.pkapparel.com`, with its document root set to the API's `public/` folder
   - a new MySQL database and user for the retail shop
3. **Vercel:** a new project from the `pkapparel-retail` repository, with the domain `www.retail.pkapparel.com`.
4. **DNS:** `www.retail.pkapparel.com` and `retail.pkapparel.com` pointing at Vercel, and `retail-api.pkapparel.com` at the hosting.
5. **Email:** create the mailbox `retail@pkapparel.com` in cPanel (*Email Accounts*), and put its password in the API's `.env` (`MAIL_PASSWORD`) when the API is set up on the hosting.
6. **Cron job:** when the API is on the hosting, add `php bin/cron.php` under cPanel → *Cron Jobs*, every 15 minutes (the API's README has the line). It sends newsletters and back-in-stock emails, and does the daily clean-ups.
7. **Hourly email limit:** ask the hosting how many emails an hour the domain may send, and set *Emails an hour* under Admin → Newsletter well below it (100 to start): order emails count towards the same limit.
8. **Google Analytics:** create a GA4 property (or a new web stream) for www.retail.pkapparel.com, and put its measurement ID (`G-…`) in Vercel as `NEXT_PUBLIC_GA_ID`.

## Risks

1. **Stock has to be right.** The wholesale shop makes to order and has no stock, so stock is new. A clear process is needed for how finished goods reach the retail stock, and for recording returns and damaged pieces. Otherwise cash-on-delivery orders sell stock that is not there.
2. **Product texts.** If wholesale product descriptions are pasted into the retail shop word for word, Google may treat the pages as duplicates and rank only one of them. Retail texts should be written for retail customers.
3. **Cash on delivery without a confirmation call** (owner decision 2026-12-02) is the most common source of fake orders and returned parcels, and the courier charges both ways. If returns become a problem, a confirmation step or a maximum order value can be added.
4. **Tax.** The owner decided on no tax (2026-12-02): prices are final and invoices show none.
5. **Newsletters from the shop's mailbox** (owner decision 2026-12-02): bulk mail from retail@pkapparel.com can make mail providers filter the shop's mail, order emails included. The shop only sends to confirmed subscribers, in small hourly batches, with one-click unsubscribe. After the first newsletters, check that order emails still reach Gmail inboxes; if not, newsletters can move to a newsletter service.

## Open questions

★ marks a recommendation on a technical choice. Business choices are the owner's.

None at the moment.
