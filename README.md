# GRINVEST website

Next.js + Tailwind CSS (JavaScript). Needs Node 22 or newer.

```
npm install
npm run dev        # work on the site: http://localhost:3000
npm run build && npm start
npm test           # calculators, planning tools, PDFs, bookings and fund data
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
| `SITE_URL` | No | Address of the live site. Default: `https://www.grinvest.co.in`. Used in the sitemap, canonical links, emails and link previews. Leave it out on the live site; example addresses are ignored. |
| `BREVO_API_KEY` | Yes | API key of Brevo (starts with `xkeysib-`). All emails of the website go out through it. |
| `BREVO_SENDER_EMAIL` | No | Sender of all emails. Default: `info@grinvest.co.in`. It must be verified at Brevo. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Instead of Brevo | A normal mailbox. Port `465` or `587`. Used only without `BREVO_API_KEY`. |
| `CONTACT_TO` | No | Inbox for enquiries. Default: `info@grinvest.co.in` |
| `SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET` | No | Google Sheet copy of each enquiry (see below) |
| `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_SECRET` | No | Sends each new lead and appointment request to a CRM (see below) |
| `LEADS_API_KEY` | No | Random text of 32+ characters. Lets a CRM read the leads (see below). Without it, the address does not exist. |
| `CRON_SECRET` | For scheduled newsletters and reminders | Random text of 32+ characters. The scheduler of the hosting sends it (see below). Without it, the address does not exist. |
| `GOOGLE_PLACES_API_KEY` | For Google reviews | Google Cloud key with only the **Places API (New)** allowed. It stays on the server. The Place ID goes into Website Settings > Google. Without the key, the home page can still link to the Google profile. |
| `GROQ_API_KEY` | For the AI | Key of Groq, from console.groq.com. Without it, the assistant answers from the FAQs and calculators. Grok by xAI is a different company, and its keys do not work. |
| `GROQ_MODEL`, `GROQ_FALLBACK_MODEL` | No | Models at Groq. Default: `openai/gpt-oss-120b`, and `openai/gpt-oss-20b` when the first one is busy or over its limit. |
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
npm run data -- samples                              # placeholder reviews for testing the admin panel, never shown on the website
npm run data -- knowledge                            # adds the first knowledge entries for the AI assistant
```

Run the backup every day with the server's scheduler, and keep copies somewhere else. A backup opens only with the same `APP_SECRET`, so keep that value in a password manager.

## Leads, appointments and CRM

- Every enquiry gets a lead ID such as `GRV-261230-7K4QP`, and every appointment request one that starts with `APT-`. The visitor, the email and the admin panel show the same ID.
- Owners download all enquiries as a CSV file under Enquiries. Excel opens it.
- Visitors choose a free time on `/book`. Owners set the days and times, and confirm, move or decline requests, under Appointments. Clients with an email address get a reminder in the 24 hours before (needs the scheduler, see below). A WhatsApp button opens a ready reminder.
- A visitor who gives an email address gets a confirmation with the lead ID, at most three a day for one address. It never holds the text of the visitor.
- **CRM, sent by the website:** with both `CRM_WEBHOOK_` settings, each new lead and request goes to that address as JSON: `{ event, sent_at, data }`. The header `X-Grinvest-Signature` is `sha256=` and the HMAC-SHA256 of the body, made with the secret. The CRM must check it. A failed message is written to the log and not sent again.
- **CRM, read by the CRM:** `GET /api/leads?after=<last id>&limit=100` with the header `Authorization: Bearer <LEADS_API_KEY>`. The answer is `{ leads, next_after }`.

## Mutual Fund Service Centre

- The services, their fields, checklists and checks are in `src/lib/service-desk.js`. Add or change a service there; the pages, forms, PDF, emails and admin list follow. The texts of the start page are under Website Pages.
- Every request gets an ID that starts with `SRV-`. Owners work on them under Service Requests. "Done" sends the client an email with a link for feedback.
- A client who verifies the email with a 6-digit code can save an unfinished form, attach documents and reuse the details of earlier verified requests. This needs an email service (Brevo). Without it, the forms still work, but without these extras.
- Documents (PDF, JPG, PNG, up to 4 MB) are stored encrypted in the database, never at ImageKit, and have no public address. They are deleted about 30 days after a request is closed. Unfinished forms and their documents are deleted after 14 days. The deletion runs when a new request, form or enquiry comes in.
- The forms refuse PAN, Aadhaar, card numbers and OTPs, and ask only for the last four digits of a bank account.
- With the CRM webhook, each request is also sent as `service_request.created`, without its documents.

## Newsletter

- Visitors subscribe on the home page or `/newsletter` and confirm the address by email within 48 hours. Owners write, preview, test, schedule and send under Newsletter, see the result for each address and download the list as CSV.
- Emails go out through Brevo. Website Settings holds the daily limit for newsletters (first value 200). Keep it well below the limit of the Brevo plan, because enquiries, appointments and codes use the same limit. The rest is sent the next day.
- "Accepted" means that Brevo took the email. Bounces, openings and clicks are shown in the Brevo account, not on the website.
- After someone unsubscribes, the address is deleted. Only a coded mark stays, so that the address is not added twice.
- Weekly, monthly and other repeating newsletters send only new articles. If there is no new article, nothing is sent.

### Setting up Brevo

1. Use an own Brevo account of GRINVEST, not the one of another project: credits, sender reputation and customer data would be mixed.
2. Verify the sender `info@grinvest.co.in`, and authenticate the domain `grinvest.co.in`. Brevo shows the DNS records. Enter them at the DNS provider and leave the MX records of the mailbox as they are.
3. Create an API key under SMTP & API and enter it as `BREVO_API_KEY` in the hosting account.
4. If Brevo blocks unknown IP addresses, allow the address of the server or turn the block off. Hosts such as Vercel change their addresses.
5. Send a test from the admin panel under Newsletter, and one enquiry through the website.

## Scheduler

Call this address every 5 to 10 minutes with the scheduler of the hosting. It sends the newsletters that are due and the appointment reminders:

```
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://www.grinvest.co.in/api/cron
```

The Newsletter page shows a note when the scheduler has not run for an hour. "Send Now" works without the scheduler while the page is open.

## Videos

Owners and editors add YouTube links under Videos. The title comes from YouTube. The newest videos of the channel in Website Settings appear by themselves from the public feed of YouTube, without an API key. The player loads only after a click.

## Planning tools

`/tools` has the risk profiler, the asset allocation analyzer, the goal studio and the dashboard. Their rules are in `src/lib/tools.js`. All figures stay in the browser of the visitor.

## PDF reports

`src/lib/pdf.js` draws every report. The reports are made in the visitor's browser, so their figures do not reach the server. The phone number, email and ARN come from Website Settings.

## Analytics

The Analytics page counts visitors, pages, calculators, PDF downloads and WhatsApp clicks per day, without cookies. It counts from the day this version goes live. Google Analytics 4 is optional: enter its ID in Website Settings.

## Database changes

The site adds missing tables and columns itself when it starts (`SCHEMA_VERSION` in `src/lib/server/schema.js`). Make a backup before you start a new version with the live database.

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
For a Join Our Team registration, the city and the experience are at the start of the message.
Share the sheet only with people who should see customer details.

## AI assistant

The assistant and the blog writer use Groq and need `GROQ_API_KEY`, also for local tests.

- The API is billed by use. Daily message and dollar limits are in `src/lib/settings.js`. Set a spending limit at the provider as well.
- Groq may keep messages for up to 30 days to find misuse and faults. The Privacy Policy says this.
- Messages with a PAN, Aadhaar or card number, or an OTP, are not stored or sent to the AI.

## Data

- Latest NAV: AMFI's public file. NAV history: api.mfapi.in, a free unofficial service without a guarantee. Confirm data licensing before launch.
- Share market charts: TradingView's free widgets (`src/components/Stocks.jsx`). They show end-of-day BSE prices. NSE symbols such as the Nifty are blocked in them. The TradingView logo and link must stay visible.
- Live share prices, Nifty values, fund manager, expense ratio, riskometer and AUM need a paid source. The site says that it does not show them.
- Stored in the database: newsletter subscribers (encrypted), newsletters, video links, enquiries, appointments, service requests with documents, and chats (encrypted), daily totals, reviews, review photos, articles, FAQs, AI usage. Owners mark enquiries as New, Contacted or Done. Enquiries stay until an owner deletes them in the panel. Chats are deleted after about 24 hours.

## Before launch

- Fill in the settings above, use HTTPS, and turn on the host's rate limiting.
- In the admin panel under Website Settings: add the Facebook link and ARN, set the booking times under Appointments, and confirm "500+ clients" and "15+ years".
- Have the policy pages, service pages and articles reviewed by GRINVEST and a legal adviser.
