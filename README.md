# GRINVEST website

Next.js + Tailwind CSS (JavaScript). Needs Node 22 or newer.

```
npm install
npm run dev        # work on the site: http://localhost:3000
npm run build && npm start
npm test           # calculator and fund data tests
```

## Admin panel

Open `/admin`. Create the first owner on the computer or server where the site runs. The password is typed there and never shown:

```
npm run admin -- add          # name, email, role, password
npm run admin -- add name@example.com Full Name   # asks only for the password
npm run admin -- list
npm run admin -- password     # set a new password
npm run admin -- reset-2fa    # lost phone: the next sign-in shows a new QR code
```

- The email and password open the panel. Two-step sign-in is **off** unless you set `ADMIN_TWO_STEP=on`. With it, the first sign-in shows a QR code for Google Authenticator or a similar app. After that, every sign-in needs the password and a 6-digit code.
- Owners can do everything. Editors can manage the services, blog, reviews, FAQs and most website pages. Owners add and remove people on the Team page.
- Sessions end after 30 minutes without activity. Sign-in attempts are limited, and changes are listed in the Activity Log.

**Services** adds, hides, moves and deletes services. The menu, the home page, the forms, the sitemap and the AI assistant follow this list. The services from the code can be hidden but not deleted. A new service starts hidden, with the texts of `ownService` in `src/lib/content/pages.js`.

**Website Pages** changes the texts, pictures and sections of every page. The fields and the original texts are in `src/lib/content/pages.js`.
The first start copies them into the `pages` table, one row for each section, and the website reads them from there. Later changes in `pages.js` do not change saved texts. A backup includes the table. Legal pages and the menu, buttons and footer are for owners only.
To add a field, add it to `pages.js` and use it in the page with `getContent("<page>")`.

## Settings

Set these in the hosting dashboard. On your own computer use the file `.env`, which git ignores.
Never commit them, and never start their names with `NEXT_PUBLIC_`.

| Name | Needed | Value |
| --- | --- | --- |
| `APP_SECRET` | Yes | Long random text (32+ characters). It encrypts enquiries and chats. If you lose or change it, the stored ones cannot be read. |
| `SITE_URL` | Yes | Address of the live site, e.g. `https://www.example.com`. Used in the sitemap and link previews. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Yes | Mailbox that sends the enquiries. Port `465` or `587`. |
| `CONTACT_TO` | No | Inbox for enquiries. Default: `info@grinvest.co.in` |
| `SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET` | No | Google Sheet copy of each enquiry (see below) |
| `ANTHROPIC_API_KEY` | For the AI | Without it the assistant answers from the FAQs and calculators |
| `AI_MODEL` | No | `claude-opus-5-6` (default), `claude-sonnet-5-6` or `claude-haiku-5-5` |
| `SUPABASE_DB_URL` | On serverless hosting | Supabase Postgres link: Connect > Transaction pooler, port 6543. When it is set, the site uses Supabase. |
| `SUPABASE_DB_CA` | With Supabase | Text of the Supabase certificate, or save the file as `certs/supabase-ca.crt` (see below) |
| `IMAGEKIT_URL_ENDPOINT`, `IMAGEKIT_PRIVATE_KEY` | No | Picture storage at ImageKit. Without them, pictures are kept in the database. |
| `DATABASE_URL`, `DATABASE_TOKEN` | No | Hosted libSQL (Turso) database, instead of Supabase. Default: the file `data/grinvest.db` |
| `ADMIN_TWO_STEP` | No | `on` also asks admins for a code from an authenticator app. Without it, the password is enough. |
| `ADMIN_EMAIL` | No | Email of the first owner. With it, `npm run admin -- add` asks only for the password. Never put a password here. |
| `TRUSTED_PROXIES` | No | Number of proxies in front of the site. Default `1` |

Make a value for `APP_SECRET`: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

Hosts such as Vercel do not keep files, so they need the hosted database. A normal server (VPS) can use the file.

## Supabase and ImageKit

1. In Supabase, open Project Settings > Database > SSL Configuration, download the certificate and save it as `certs/supabase-ca.crt`. The server refuses a connection that it cannot verify.
2. Add the settings above, then run `npm run data -- move`. It copies the local data and pictures. It stops if Supabase is already in use, and it does not change the local file.
3. Restart the site. Check that the blog pictures and the admin panel open.

The tables are created automatically. Row level security is on and has no policies, so the public Supabase API cannot read them. Do not add policies and do not use the Supabase keys in the browser.
Pictures are private at ImageKit. Visitors get them through this site, and only after approval.

## Backups

```
npm run data -- backup                               # writes an encrypted file to backups/
npm run data -- restore backups/<file> --replace     # saves the present state first
npm run data -- samples                              # adds the 14 placeholder reviews, tagged "Sample review"
npm run data -- knowledge                            # adds the first knowledge entries for the AI assistant
```

Run the backup every day with the server's scheduler, and keep copies somewhere else. A backup opens only with the same `APP_SECRET`, so keep that value in a password manager.

## Google Sheet

1. Create a sheet. Open Extensions > Apps Script and paste the code below.
2. In Project Settings > Script properties, add `SECRET` with a long random value.
3. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone.
4. Put the web app link in `SHEET_WEBHOOK_URL` and the same random value in `SHEET_WEBHOOK_SECRET`.

```js
function doPost(e) {
  const out = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    const { secret, row } = JSON.parse(e.postData.contents);
    if (!secret || secret !== PropertiesService.getScriptProperties().getProperty("SECRET")) return out({ ok: false });
    lock.waitLock(10000);
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow(row.slice(0, 9).map(String));
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  } finally {
    lock.releaseLock();
  }
}
```

Columns: time, source, name, mobile, email, service, company, employees, message.
Share the sheet only with people who should see customer details.

## AI assistant

On your own computer: `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`.
The website itself needs `ANTHROPIC_API_KEY`, also for local tests.

- The API is billed by use. Daily message and dollar limits are in `src/lib/settings.js`. Set a spending limit in the Claude Console as well.
- If a safety filter stops an answer, the API retries it on another model (`fallbacks`).
- Claude Opus 5.6 needs 30-day data retention at the provider. The Privacy Policy says this.
- Messages with a PAN, Aadhaar or card number, or an OTP, are not stored or sent to the AI.

## Data

- Latest NAV: AMFI's public file. NAV history: api.mfapi.in, a free unofficial service without a guarantee. Confirm data licensing before launch.
- Share market charts: TradingView's free widgets (`src/components/Stocks.jsx`). They show end-of-day BSE prices. NSE symbols such as the Nifty are blocked in them. The TradingView logo and link must stay visible.
- Live share prices, Nifty values, fund manager, expense ratio, riskometer and AUM need a paid source. The site says that it does not show them.
- Stored in the database: enquiries and chats (encrypted), reviews, review photos, articles, FAQs, AI usage. Owners mark enquiries as New, Contacted or Done. Enquiries stay until an owner deletes them in the panel. Chats are deleted after about 24 hours.

## Before launch

- Fill in the settings above, use HTTPS, and turn on the host's rate limiting.
- In the admin panel under Website Settings: add the Facebook link and ARN, turn off the sample testimonials, and confirm "500+ clients" and "8+ years".
- Have the policy pages, service pages and articles reviewed by GRINVEST and a legal adviser.
