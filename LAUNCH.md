# Launching www.retail.pkapparel.com

Everything needed to put the shop online, set it up and open it, in order. It takes an afternoon. Steps 1–3 need someone
comfortable with cPanel, Vercel and DNS; steps 4–6 are done in the shop's own admin.

Two projects work together. Each has its own README with the details:

- **The API** (`pkapparel-retail-apis`): PHP and MySQL on the cPanel hosting, at `https://retail-api.pkapparel.com`.
- **The website** (`pkapparel-retail`, this repository): Next.js on Vercel, at `https://www.retail.pkapparel.com`. The shop's
  admin is at `/admin` on the same site.

## 1. Put the code on GitHub

- [ ] Create two **private** repositories on GitHub: `pkapparel-retail` and `pkapparel-retail-apis`.
- [ ] Push each folder to its repository. Neither contains secrets: `.env` files are never committed.

## 2. The API on cPanel

**PHP and the subdomain**

- [ ] *MultiPHP Manager*: PHP **8.2 or newer** for the subdomain. *Select PHP Version → Extensions*: `pdo_mysql`, `mbstring`,
      `gd`, `exif`, `intl`.
- [ ] *Domains*: create `retail-api.pkapparel.com` with its document root set to the API's **`public`** folder, for example
      `/home/<account>/pkapparel-retail-apis/public`. Never point it at the API folder itself.
- [ ] *SSL/TLS Status*: run AutoSSL, so the subdomain has a certificate.

**The code**

- [ ] On a computer with PHP and Composer, open a terminal in the **`pkapparel-retail-apis`** folder (not this website
      folder, which has no Composer packages) and run `composer install --no-dev --optimize-autoloader`. This leaves
      out the test tools; running `composer install` in that folder later brings them back.
- [ ] Upload the API folder to `/home/<account>/pkapparel-retail-apis`, with `vendor/`, but without `.env`, `.git` and
      `tests/`. Include the folders `storage/` (the API writes its log there) and `public/uploads/` (for the photos)
      with their `.htaccess` files, but none of the other files in them: logs, test results or photos from a computer.
      (With a terminal on the hosting, `git clone` and `composer install --no-dev` there instead.)
- [ ] Make `storage/` and `public/uploads/` writable by PHP (usually already the case).

**The database and the mailbox**

- [ ] *MySQL Databases*: create a database and a user (cPanel adds your account name in front, e.g. `account_retail`),
      and add the user to the database with **all privileges**.
- [ ] *Email Accounts*: create the mailbox **retail@pkapparel.com**. Its server and port are under *Connect Devices*
      (Secure SSL/TLS settings).

**`.env`**

- [ ] Copy `.env.example` to `.env` on the hosting (in *File Manager*) and fill it in:
  - `APP_ENV=production`, `APP_DEBUG=false`
  - `WEB_URL=https://www.retail.pkapparel.com`
  - `CLIENT_KEY`: a long random secret, e.g. from `php -r "echo bin2hex(random_bytes(32));"`. The website gets the same
    value in step 3. Keep it somewhere safe.
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`: from the database step, with the account prefix.
  - `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION` from *Connect Devices*, `MAIL_USERNAME=retail@pkapparel.com` and the
    mailbox's password in `MAIL_PASSWORD`.

**Tables, the first staff account, the cron job**

- [ ] Create the tables: `php bin/migrate.php` in a terminal. Without a terminal: in *phpMyAdmin*, import the files of
      `database/migrations` in number order (the API's README explains how to record them).
- [ ] The first staff account: `php bin/create-staff.php --name="Your Name" --email=you@example.com`. It prints a
      password, once. Without a terminal, run it once from *Cron Jobs* (the API's README explains how).
- [ ] *Cron Jobs*: every 15 minutes, `php /home/<account>/pkapparel-retail-apis/bin/cron.php`. Use the PHP 8.2 command
      of your hosting if plain `php` is an older version (e.g. `/opt/cpanel/ea-php82/root/usr/bin/php`). It sends
      newsletters and back-in-stock emails and does the daily clean-ups.
- [ ] Check: `https://retail-api.pkapparel.com/v1/health` shows `"status":"ok"` and `"database":"ok"`.

## 3. The website on Vercel

Do this once the API answers (the last check of step 2): building the website reads the shop's data from the API.

- [ ] *Add New → Project*: import the `pkapparel-retail` repository (Vercel detects Next.js).
- [ ] Before clicking *Deploy*, open *Environment Variables* on that same screen and add:

  | Name | Value |
  |---|---|
  | `API_URL` | `https://retail-api.pkapparel.com` |
  | `API_CLIENT_KEY` | the same secret as `CLIENT_KEY` in the API's `.env` |
  | `NEXT_PUBLIC_SITE_URL` | `https://www.retail.pkapparel.com` |
  | `SITE_INDEXABLE` | `false` for now (step 6 changes it) |

  Leave out `NEXT_PUBLIC_GA_ID` for now (step 6).
- [ ] Deploy. If it ran without the variables (the log says "API_URL is not set"), add them under *Settings →
      Environment Variables*, then *Deployments → ⋯ → Redeploy*: changed variables only reach new deployments.
- [ ] *Settings → Domains*: add `www.retail.pkapparel.com`, the shop's address, and `retail.pkapparel.com` redirecting
      to it. At the DNS host of pkapparel.com (often cPanel's *Zone Editor*), add the records Vercel shows for both,
      usually a `CNAME` to `cname.vercel-dns.com`. Wait until Vercel shows both as valid.
- [ ] Open `https://www.retail.pkapparel.com`: the home page shows (without products for now).

## 4. Set up the shop (in the admin)

At `https://www.retail.pkapparel.com/admin`, log in with the first staff account.

- [ ] *My account*: change the password you were given.
- [ ] *Company & delivery*:
  - the company's name, legal name and full address (they appear on invoices, in the policies, and in the return
        instructions customers get);
  - the phone, WhatsApp number and email customers use;
  - the delivery charge (Rs 150), and free delivery from an amount, if you want it.
- [ ] *Staff accounts*: add the team. Everyone can use everything.
- [ ] *Categories* and *Size charts*: check them; add size charts for the product pages.
- [ ] *Products*: add each product, its colours with photos, and its stock, then set it to *In the shop*.
- [ ] *Newsletter → Emails an hour*: ask the hosting how many emails an hour the domain may send, and set this well
      below it (100 to start). Order emails count towards the same limit.
- [ ] Optional: *Banners* for the home page, *Discount codes* for the launch.

## 5. Test on the live site

The shop is live but hidden from Google until step 6. With your own email address and phone number:

- [ ] Place an order as a guest. The confirmation email arrives in your inbox (not in spam), and the shop's notice
      arrives at retail@pkapparel.com. If emails do not arrive, check `MAIL_*` in the API's `.env` and
      `storage/logs/api-<date>.log` on the hosting.
- [ ] Create an account, confirm your email, log in, and place a second order with a saved address.
- [ ] In the admin: mark the first order packed, shipped (with a tracking number) and delivered, and print its invoice.
      The shipped and delivered emails arrive.
- [ ] Cancel the second order: its pieces go back in stock.
- [ ] Sign up for the newsletter at the bottom of a page and confirm it from the email.
- [ ] Afterwards, cancel any test order that is still open. Test orders stay in the order history and the reports; that is harmless.

## 6. Launch

- [ ] Vercel: set `SITE_INDEXABLE=true`, then *Deployments → Redeploy*. Search engines may now index the shop.
- [ ] [Google Search Console](https://search.google.com/search-console): add `https://www.retail.pkapparel.com` and submit
      the sitemap `https://www.retail.pkapparel.com/sitemap.xml`.
- [ ] [Google Analytics](https://analytics.google.com): create a GA4 property (or a new web stream) for
      `https://www.retail.pkapparel.com`, put its measurement ID (`G-…`) in Vercel as `NEXT_PUBLIC_GA_ID`, and redeploy.
      The *Realtime* report then shows visitors.
- [ ] Tell your customers!

## After launch

- **Every day:** the admin's *Dashboard* shows what is waiting: orders to pack and ship, parcels with the courier,
  return requests and refunds to send. New reviews are emailed to the shop; hide any that should not be there.
- **Every week:** *Reports* for sales, best sellers, sizes running low and sizes customers wait for.
- **Backups:** the database and the API's `public/uploads` folder (product photos, banners, review photos) are not on
  GitHub. Make sure the hosting backs them up (cPanel *Backup*, or JetBackup if the hosting has it).
- **After the first newsletters:** check that order emails still reach Gmail inboxes (see risk 5 in `PLAN.md`).
- **Updating the shop:** push to GitHub; Vercel deploys the website by itself. For the API, upload the changed files and
  run any new migrations (`php bin/migrate.php`).
