// Drafts for the client’s legal review. `s` holds the settings from the admin panel.
export const legalPages = {
  "privacy-policy": {
    title: "Privacy Policy", desc: "How GRINVEST Financial Services LLP collects, uses, protects and deletes your personal information.",
    body: (s) => `GRINVEST Financial Services LLP (“GRINVEST”, “we”) respects your privacy. This policy explains what we collect on this website, why we need it and the choices you have.

## What we collect
- **Enquiry forms:** your name, mobile number, email, the service you choose and your message. Corporate enquiries also include the company name and the number of employees. Registrations to join our team also include your city and work experience.
- **Reviews:** your name, rating, review and photo, if you add one.
- **Newsletter:** your email address and the topics you choose. We send newsletters only after you confirm the address, and we record whether an email was sent.
- **AI assistant:** the messages in your conversation.
- **Appointments:** your name, mobile number, email if you give it, the consultation type, date, time and your message.
- **Mutual Fund Service Centre:** your name, mobile number, email if you give it and the details of the service, such as scheme, folio number and amount. For a bank change we ask only for the bank name and the last four digits. If you verify your email, also an unfinished form and the documents you attach.
- **Calculators, Financial Health Check, planning report and PDF reports:** the figures and the name you enter stay in your browser. We do not receive or store them.
- **Security records:** a coded form of your internet address, which we use to stop spam and misuse.
- **Website statistics:** daily totals of page views, calculator use, PDF downloads and clicks on the WhatsApp and call buttons. They use no cookies and do not identify you. Google Analytics loads only if you accept it in the cookie notice.

Please do not share your PAN, Aadhaar, full bank account numbers, card numbers, passwords or OTP through this website. We will never ask for them here.

## How we use it
- To reply to your enquiry and provide the service you asked for.
- To publish your review, after we approve it.
- To protect and improve the website.

We ask for your consent in the form. We do not sell your information, and we do not use enquiries to train AI models.

## Who can see it
Only authorised people at GRINVEST can open enquiries. We use service providers for hosting, the database, picture storage, email, spreadsheets and the AI assistant. They process information for us under their own terms. Our emails go out through Brevo, an email service from France. It receives the address and the content of each email, and it can record whether an email was opened and which link was clicked. We may also share information when the law requires it.

When you use the AI assistant, your messages are sent securely to our AI provider, Groq, to create the answer. The provider may keep them for a limited time, currently up to 30 days, for safety and legal reasons. See our [AI Usage Policy](/ai-usage-policy).

The share market charts come from TradingView. When a chart loads, TradingView receives your internet address and the address of this website. TradingView states that its charts do not set cookies.

Our videos play from YouTube. The player loads only after you click on a video. YouTube (Google) then receives your internet address and may store data in your browser, under its own privacy policy.

A map of our office, where we show one, comes from Google Maps. It loads only after you click on it, and Google then receives your internet address.

If you open a partner website such as AssetPlus, its own privacy policy applies.

## How long we keep it
- Enquiries and appointments on this website: until we no longer need them or you ask us to delete them, unless the law requires longer.
- AI conversations on this website: deleted about 24 hours after your last message.
- Service Centre: unfinished forms and their documents for 14 days. Documents of a request until about 30 days after it is closed. Requests until we no longer need them or you ask us to delete them, unless the law requires longer.
- Newsletter: until you unsubscribe. We then delete the address and keep only a coded mark, so that it is not added again by mistake. Addresses that were never confirmed: 7 days.
- Reviews: until you ask us to remove them.

## How we protect it
The website uses encrypted connections. Enquiries, service requests and attached documents are stored in encrypted form, and staff accounts are protected by a password and sign out automatically. No system is completely secure, but we work to reduce the risk.

## Cookies
We use one necessary cookie when you start a chat with the AI assistant, so that it can remember the conversation, and one when you verify your email in the Service Centre. Statistics cookies load only after you accept them.

## Your choices
You can ask us to show, correct or delete your information, or withdraw your consent. Write to [${s.email}](mailto:${s.email}). If you are not satisfied with our answer, please see [Grievance Redressal](/grievance-redressal).

## Changes
We will show changes to this policy on this page.`,
  },
  terms: {
    title: "Terms & Conditions", desc: "The terms for using the GRINVEST Financial Services LLP website, calculators and AI assistant.",
    body: (s) => `By using this website, you accept these terms. If you do not agree with them, please do not use the website.

## Information, not advice
The articles, calculators, fund data and AI answers on this website are for general information and education. They are not investment, tax, insurance or legal advice, and they are not an offer to buy or sell anything. Please speak with a qualified professional before you decide.

## Calculators
Calculators use the numbers you enter and fixed assumptions. Results are estimates and not a promise. Actual returns, loan charges and premiums will differ.

## Mutual fund data
NAV and scheme information comes from public sources, which we name on the page. It may be late, incomplete or wrong. Please check the fund house’s website before you make a decision.

## Services
Our services are provided under the rules that apply to each product, and only where we are authorised to provide them. Separate forms and agreements may apply. Insurance and investment products are issued by the insurer or fund house, and not by GRINVEST.

## Reviews
Please post only your own, honest experience. We may refuse or remove reviews that are false, offensive or private. We may shorten a review, but we do not change its meaning.

## Fair use
Do not misuse the website, attempt to break its security, copy it in bulk or send spam.

## Links to other websites
We link to partner and official websites for your convenience. We do not control them and are not responsible for their content.

## Responsibility
We take care to keep this website correct and available, but we cannot promise that it is always free of errors. As far as the law allows, we are not responsible for losses that result from relying only on this website.

## Law
These terms follow the laws of India. Courts in Delhi have jurisdiction.

## Contact
Questions about these terms: [${s.email}](mailto:${s.email}).`,
  },
  "risk-disclaimer": {
    title: "Investment Risk Disclaimer", desc: "Important information about market risk, mutual funds, insurance and the estimates on this website.",
    body: () => `**Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.**

## Market risk
The value of an investment can go up or down. You may get back less than you invested. Past performance does not guarantee future returns.

## No guaranteed returns
GRINVEST does not promise or guarantee any return. If anyone offers you guaranteed returns in our name, please do not pay, and inform us.

## Types of risk
- **Market risk:** prices change with the economy, companies and events.
- **Interest rate risk:** bond prices usually fall when interest rates rise.
- **Credit risk:** a borrower may fail to pay interest or principal.
- **Liquidity risk:** some investments cannot be sold quickly at a fair price.
- **Inflation risk:** your money may grow more slowly than prices.

Check the Riskometer of a scheme and read its Scheme Information Document and Key Information Memorandum before you invest.

## Fund data on this website
Returns are calculated from past NAVs. The date and the method are shown with them. Showing a scheme on this website does not mean that we recommend it.

## Insurance
Insurance is subject to the terms, conditions and exclusions of the policy. Please read the policy wording before you buy.

## Our role
The information on this website is for education. It is not personalised investment advice. Before you invest, consider your goals, time and risk comfort, and ask a qualified professional when needed.`,
  },
  "grievance-redressal": {
    title: "Grievance Redressal", desc: "How to raise a complaint with GRINVEST Financial Services LLP and what to do if it is not resolved.",
    body: (s) => `We want to solve every problem fairly. Please follow these steps.

## Step 1: Contact us
Write to [${s.email}](mailto:${s.email}) with the subject “Grievance”.${s.officer ? ` Your complaint will be handled by ${s.officer}.` : ""}${s.phone ? ` You can also call [${s.phone}](tel:${s.phone.replace(/\s/g, "")}).` : ""}

Please include your name, contact number, the product or service, the dates and what happened. Do not send your password, PIN or OTP.

## Step 2: Contact the company that issued the product
If the complaint is about a mutual fund scheme or an insurance policy, you can also contact the fund house or insurer directly. Their contact details are on your statement or policy.

## Step 3: Contact the regulator
If the company does not resolve your complaint, you can use the official systems:
- **Mutual funds and securities:** [SEBI SCORES](https://scores.sebi.gov.in)
- **Insurance:** [IRDAI Bima Bharosa](https://bimabharosa.irdai.gov.in)
- **Mutual fund distributors:** [Association of Mutual Funds in India (AMFI)](https://www.amfiindia.com)

These websites are run by the authorities and not by GRINVEST.`,
  },
  "ai-usage-policy": {
    title: "AI Usage Policy & Disclaimer", desc: "How the GRINVEST AI Assistant works, what it cannot do and how your conversations are handled.",
    body: () => `The GRINVEST AI Assistant is a computer program and not a person. It answers general questions about mutual funds, SIP, insurance, loans and planning, and helps you find pages and calculators.

## AI financial disclaimer
Information provided by the GRINVEST AI Assistant is for general educational and informational purposes only. It does not constitute personalized investment advice or a guarantee of returns. Mutual Fund investments are subject to market risks. Please read all scheme-related documents carefully before investing.

## What it does not do
- It does not recommend that you buy, sell or hold any product.
- It does not guarantee returns or predict markets.
- It is not a SEBI-registered investment adviser and does not replace a qualified professional.
- It does not ask for PAN, Aadhaar, bank details, passwords or OTP. Please do not share them.

## It can make mistakes
AI answers can be wrong or incomplete. NAVs and returns come from the data sources shown on our fund pages. Please check important facts with the fund house, the insurer or our team.

## Your conversation
- Messages are sent securely from our server to our AI provider, Groq, to create a reply. The provider may keep them for a limited time, currently up to 30 days, for safety and legal reasons.
- This website deletes the conversation about 24 hours after your last message.
- We do not use your enquiry or chat to train AI models.
- If you ask to be contacted, the assistant sends us your name, mobile number, optional email and a short summary, only after you agree.

## AI in our articles
We may use AI to help prepare drafts. A person at GRINVEST must review and approve an article before it is published.

## Prefer a person?
Use the [contact form](/contact) at any time. Our team will help you directly.`,
  },
};
