// Starting content, copied into the database once. After that, edit it in the admin panel.
export const seedFaqs = [
  ["What does GRINVEST Financial Services do?", "We help individuals, families and organisations with mutual funds and SIP, financial and retirement planning, life, health and motor insurance, and corporate financial solutions."],
  ["How can I reach GRINVEST?", "We work online and by phone. Fill in the contact form, and our team will get in touch with you. You can also call or send a WhatsApp message."],
  ["How do I start a SIP?", "Tap the “Start Your SIP” button or scan the QR code on our home page. It opens the GRINVEST page on AssetPlus. You need to complete KYC before your first investment. Our team can help you with the steps."],
  ["Are returns from mutual funds guaranteed?", "No. Mutual fund returns depend on the market, and you can lose money. Our calculators show estimates only."],
  ["What is the minimum amount to start a SIP?", "It depends on the scheme. Many schemes accept small monthly amounts. Please check the scheme document or ask us."],
  ["Which documents do I need?", "For KYC, you usually need proof of identity and address, a photo and bank details. Share them only on the official investment platform, never through this website’s forms or chat."],
  ["How current are the NAVs on this website?", "Fund houses publish a NAV once for each business day. We update from AMFI’s public file every hour and show the NAV date next to each value."],
  ["Is the AI assistant a financial adviser?", "No. It is a computer program that shares general information. For anything important or personal, please speak with our team."],
  ["How do you protect my information?", "Enquiries are encrypted, and only authorised people can open them. We never ask for your PAN, Aadhaar, bank details or OTP on this website. Please see our Privacy Policy."],
  ["How do I book a consultation?", "The consultation is free. Fill in the contact form with your name, mobile number and the service you need. Our team will get in touch with you."],
];

export const seedPosts = [
  {
    slug: "guide-to-mutual-funds-and-sip", title: "A Simple Guide to Mutual Funds & SIP", category: "Investing", image: "/images/blog-sip.webp", published: "2026-12-20",
    excerpt: "What a mutual fund is, how a SIP works and what to check before you invest.", seoTitle: "Mutual Funds & SIP: A Simple Guide for Beginners", seoDesc: "Learn what mutual funds and SIPs are, how they work, the risks involved and what to check before you start investing.",
    body: `A mutual fund collects money from many people and invests it in shares, bonds or other assets. A professional fund manager runs it, and you own units of the fund. The price of one unit is called the **NAV** (Net Asset Value).

## What is a SIP?
A Systematic Investment Plan (SIP) invests a fixed amount every month. When the NAV is low, you get more units. When it is high, you get fewer. This spreads your purchase cost over time, but it does not remove the risk of loss.

## The main types of funds
- **Equity funds** invest mostly in shares. They can grow more over long periods, but they also fall sharply at times.
- **Debt funds** invest in bonds and similar instruments. They are usually steadier, but they still carry interest rate and credit risk.
- **Hybrid funds** mix the two.
- **Index funds** follow a market index, such as the Nifty 50.

## Before you start
1. Decide what the money is for and when you need it.
2. Keep an emergency fund first.
3. Check the scheme’s Riskometer, costs and exit load.
4. Complete your KYC.

## Try an example
If you invest ₹5,000 every month for 10 years and the return is 12% a year, the estimate is about ₹11.6 lakh. You would have invested ₹6 lakh. Real returns will be different and can be negative. Try your own numbers in the [SIP calculator](/calculators/sip).

## Common mistakes
- Stopping a SIP only because the market has fallen.
- Choosing a fund only from last year’s return.
- Using equity funds for money that you need soon.

Do you have a question? [Contact our team](/contact), and we will explain it in simple language.`,
  },
  {
    slug: "how-to-plan-for-your-retirement", title: "How to Plan for Your Retirement", category: "Retirement", image: "/images/blog-retirement.webp", published: "2026-12-18",
    excerpt: "Five clear steps to estimate your retirement corpus and start building it.", seoTitle: "How to Plan for Retirement in 5 Simple Steps", seoDesc: "Estimate your retirement expenses, understand inflation and build a corpus step by step with this simple retirement planning guide.",
    body: `Retirement may last 25 years or longer. Your salary stops, but your expenses do not. A plan helps you prepare calmly.

## 1. Know your expenses
Write down what you spend every month. Remove costs that will end, such as a home loan, and add costs that may rise, such as healthcare.

## 2. Add inflation
Prices rise every year. At 6% inflation, monthly expenses of ₹50,000 today become about ₹2.15 lakh in 25 years. See the effect in the [Inflation calculator](/calculators/inflation).

## 3. Estimate your corpus
The [Retirement Corpus calculator](/calculators/retirement) uses your age, expenses and expected returns to give a first estimate. Treat it as a direction and not as a promise.

## 4. Invest regularly
Count your EPF, PPF and NPS first. Then plan a monthly investment for the remaining amount. If the figure looks large, begin with what you can and raise it every year with a [step-up SIP](/calculators/step-up-sip).

## 5. Protect the plan
- Keep health insurance of your own, separate from your employer’s policy.
- Keep an emergency fund.
- Do not use retirement money for other goals.

## As retirement comes closer
Slowly move the money you need in the first few years to steadier options. A market fall just before you retire can then do less damage.

Review the plan once a year. If you need help, [talk to our team](/contact).`,
  },
  {
    slug: "financial-planning-for-your-childs-future", title: "Financial Planning for Your Child’s Future", category: "Family", image: "/images/blog-child.webp", published: "2026-12-15",
    excerpt: "Start early, estimate the real cost and protect the goal.", seoTitle: "Child Education Planning: A Guide for Parents", seoDesc: "A simple guide for parents to estimate future education costs, invest monthly and protect a child’s goals with the right cover.",
    body: `Parents often begin to save for college when the fees are already close. Starting early makes the same goal much easier.

## Estimate the future cost
Take the cost of a course today and add yearly price rises. A course that costs ₹15 lakh today would cost about ₹42 lakh in 12 years, if fees rise by 9% a year. Check your own figures in the [Education Cost calculator](/calculators/education-cost).

## Keep each goal separate
School, college and marriage come at different times. Give each goal its own amount, date and investment. You will see clearly which one is on track.

## Match the investment to the time
- **More than 7 years:** you may have time to face the ups and downs of equity funds.
- **3 to 7 years:** consider a more balanced mix.
- **Less than 3 years:** safety and access matter more than growth.

These are general ideas. The right mix depends on your own situation.

## Protect the goal
If a parent’s income stops, the plan should not stop. Check your life cover in the [Life Insurance calculator](/calculators/life-insurance), and keep health insurance for the whole family.

## Move to safety in time
Begin to shift the money to steadier options two or three years before the fees are due.

A small monthly amount, started today, can make a real difference. [Ask us](/contact) if you want help with the first step.`,
  },
];
