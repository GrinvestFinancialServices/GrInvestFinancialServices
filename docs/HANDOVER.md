# GRINVEST website: technical handover

This document contains no passwords or keys. Hand those over separately through a password manager. The technical details are in [README.md](../README.md).

## What is handed over

| Item | Where it is |
| --- | --- |
| Source code | This project folder, without `node_modules`, `.next` and `.env` |
| Database | Supabase project (Postgres). The site connects with `SUPABASE_DB_URL`. |
| Pictures from the admin panel | ImageKit account, private files |
| Admin panel | `https://www.grinvest.co.in/admin`. Each person gets an own account. Create owners with `npm run admin -- add`. |
| Settings and keys | Environment settings of the hosting account. The README lists every name. |
| Backups | Encrypted files made with `npm run data -- backup`. They open only with the same `APP_SECRET`. |

## Accounts and running costs

Every account should belong to GRINVEST, with a GRINVEST email address and payment method. The developer gets access as an invited member, which can be removed later. The plans and prices are to be filled in from each provider's current price list.

| Service | Used for | Needed | How it is charged | Owner, plan, renewal date |
| --- | --- | --- | --- | --- |
| Domain grinvest.co.in | Address of the website | Yes | Every year | To fill in |
| Hosting and SSL | Runs the website | Yes | By plan | To fill in |
| Supabase | Database | Yes | By plan | To fill in |
| ImageKit | Pictures uploaded in the admin panel | Optional | By plan | To fill in |
| Brevo | Sends all emails: enquiries, appointments, Service Centre, codes for the email check, newsletters | Yes | Free plan with a daily limit, or by plan | To fill in |
| Mailbox info@grinvest.co.in | Receives the enquiries and the answers of clients | Yes | By mailbox | To fill in |
| Groq API | Answers of the AI assistant | For the AI | By use. The daily limit is in Website Settings. | To fill in |
| AMFI, api.mfapi.in | Latest and past NAV | Yes | No charge. The second one is unofficial and has no guarantee. | None |
| YouTube | Videos and the public feed of the channel | For videos | No charge, no API key | Channel of GRINVEST |
| Scheduler of the hosting | Newsletters, appointment reminders, daily backup | Yes | Often part of the hosting plan. To check. | To fill in |
| TradingView widgets | Share market charts | Yes | No charge for the free widgets | None |
| Google Analytics 4, Search Console | Visitor figures, Google Search | Optional | No charge for the standard version | To fill in |

## Not possible without another service

| Feature | What it needs |
| --- | --- |
| Fund manager, AUM, expense ratio, Riskometer, benchmark, exit load, minimum investment and holdings | A paid, licensed mutual fund data source. Until then the site says "See the factsheet". |
| Finding a client by Client ID in the Service Centre | The client list of the CRM or of the RTAs. Today a client is recognised by a verified email and earlier requests. |
| Google Reviews | Google Business Profile and an integration |
| Automatic WhatsApp or SMS reminders | WhatsApp Business API or an SMS provider. Today reminders go out by email, and a button opens the ready WhatsApp message. |
| Bounced and opened emails in the admin panel | The reports are in the Brevo account. Showing them on the website is extra work. |
| Automatic link to a CRM | The webhook or the leads API is ready. The CRM has to be set up for it. |

## Going live

1. Make a backup of the live database: `npm run data -- backup`.
2. Enter the settings from the README in the hosting account.
3. Publish the new version. Its first start adds the new tables by itself.
4. Send one real enquiry, one appointment request and one service request with a verified email. Check the email, the admin panel and the WhatsApp number.
5. Set `CRON_SECRET` and let the scheduler call `/api/cron` every 5 to 10 minutes (see the README). Subscribe with your own address and send yourself a first newsletter.
6. Set the booking times, and enter the Google Analytics ID and the Search Console code.
7. Schedule the daily backup, keep a copy in another place, and try a restore once on a test database.

## If something goes wrong

- **New version has a fault:** publish the previous version again. The new tables do not disturb it.
- **Data is lost or wrong:** `npm run data -- restore backups/<file> --replace`. It saves the present state first.
- **A key was seen by someone else:** make a new one at the provider and replace it in the hosting account. Do not change `APP_SECRET` without a plan, because the stored enquiries and backups cannot be read without the old value.
- **An admin leaves:** remove the person on the Team page.
