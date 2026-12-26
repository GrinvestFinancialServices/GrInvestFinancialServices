// Text of the service pages. `calcs` are calculator links and `service` is the choice preselected in the enquiry form.
const FUND_NOTE = "Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully. Past performance does not guarantee future returns.";
const COVER_NOTE = "Insurance is subject to the terms, conditions and exclusions of the policy. Please read the policy wording carefully before you buy. The insurer decides on every proposal and claim.";

export const services = [
  {
    slug: "mutual-funds-sip", icon: "chart", title: "Mutual Funds & SIP", service: "Mutual Funds & SIP", short: "Invest systematically for long-term wealth",
    heading: ["Start small.", "Stay regular."], seo: ["Mutual Funds & SIP in East Delhi", "Learn how mutual funds and SIPs work and start a SIP with guidance from GRINVEST Financial Services in East Delhi and Delhi NCR."],
    intro: "A mutual fund collects money from many investors and invests it in shares, bonds or other assets. A SIP lets you invest a fixed amount in a fund every month, so you do not need a large sum or perfect timing.",
    details: [["Fund types explained", "We explain equity, debt, hybrid, index and ELSS funds in plain language, including what can go wrong with each."], ["SIP, lumpsum, STP and SWP", "Understand when each method is useful, from building money monthly to drawing a regular income later."], ["Matching funds to goals", "We look at your goal, time and comfort with risk before we discuss fund categories."], ["Paperwork and support", "Get help with KYC, starting a SIP, changing it and understanding your statements."]],
    benefits: ["Start with a small monthly amount", "Spread your money across many investments", "Professional fund management", "Most open-ended funds let you withdraw when you need to", "Buying every month spreads your purchase cost"],
    faqs: [["Is my money safe in a mutual fund?", "Mutual funds are regulated by SEBI, but returns are not guaranteed. The value goes up and down with the market, and you can lose money, especially over short periods."], ["Can I stop or change my SIP?", "Yes. In most open-ended funds you can pause, change or stop a SIP. Units you already hold stay invested until you redeem them. Exit loads and lock-ins may apply; ELSS units are locked for three years."], ["What is the difference between direct and regular plans?", "Both plans own the same portfolio. A regular plan includes a distributor’s commission in its expenses, so its expense ratio is higher. A direct plan has no commission, and you manage everything yourself."], ["How is GRINVEST paid?", "A mutual fund distributor earns a commission from the fund house on regular plans. You can ask us about the commission on any scheme we discuss."]],
    calcs: ["sip", "lumpsum", "step-up-sip", "swp"], note: FUND_NOTE, sip: true,
  },
  {
    slug: "wealth-management", icon: "layers", title: "Wealth Management", service: "Wealth Management", short: "Build, grow and preserve wealth",
    heading: ["One clear view of", "all your money."], seo: ["Wealth Management in East Delhi & Delhi NCR", "Bring your investments, insurance and goals together with wealth management support from GRINVEST Financial Services, East Delhi."],
    intro: "Many families hold deposits, funds, policies and property that were never planned together. Wealth management brings them into one picture, so every part has a purpose.",
    details: [["Complete review", "We list what you own, what you owe and what is protected, and look for gaps and overlaps."], ["Asset allocation", "We discuss how to divide money between growth, stability and quick access, based on your goals and risk comfort."], ["Regular reviews", "Goals, income and markets change. Scheduled reviews keep the plan close to real life."], ["Family readiness", "We help you organise nominations and records, so your family can find everything when needed."]],
    benefits: ["All your finances in one view", "Decisions linked to goals, not to market noise", "Protection planned with growth", "Regular reviews with a person you know"],
    faqs: [["Do I need a large amount to begin?", "No. A clear plan helps at every income level. We begin with your goals and the savings you have today."], ["Will you guarantee a return?", "No. Nobody can honestly guarantee market returns. We focus on a sensible mix, regular investing and reviews."], ["Can I keep my existing investments?", "Yes. We review them first. You decide on every change, and we also explain possible exit loads and taxes to check."]],
    calcs: ["goal-planning", "lumpsum", "inflation"], note: FUND_NOTE,
  },
  {
    slug: "financial-planning", icon: "target", title: "Financial Planning", service: "Financial Planning", short: "Goal-based, holistic financial planning",
    heading: ["Give every goal", "a plan."], seo: ["Financial Planning in East Delhi", "Goal-based financial planning support for families and professionals in East Delhi and Delhi NCR from GRINVEST Financial Services."],
    intro: "Financial planning turns “I should save more” into clear steps: how much, for what, by when. It covers daily money, emergencies, protection and long-term goals.",
    details: [["Cash flow and budget", "See where your income goes and how much you can comfortably invest."], ["Emergency fund", "Set aside money for surprises before you take market risk."], ["Protection first", "Check life and health cover, so one event does not break the plan."], ["Goal roadmap", "Give each goal a cost, a date and a monthly amount, and review it regularly."]],
    benefits: ["A written plan you can follow", "Clear priorities when money is limited", "Fewer decisions based on fear or excitement", "Progress you can measure"],
    faqs: [["When should I start planning?", "As early as you can. More time lets you invest smaller amounts and gives your money longer to grow."], ["How large should an emergency fund be?", "Many people keep three to six months of essential expenses in a place that is safe and easy to reach. You may need more if your income is irregular."], ["How often should I review the plan?", "Once a year is a good habit. Also review it after a marriage, a child, a new job, a new loan or a large expense."]],
    calcs: ["goal-planning", "inflation", "life-insurance", "sip"], note: FUND_NOTE,
  },
  {
    slug: "retirement-planning", icon: "armchair", title: "Retirement Planning", service: "Retirement Planning", short: "Plan a financially independent retirement",
    heading: ["Retire from work,", "not from life."], seo: ["Retirement Planning in East Delhi", "Estimate your retirement corpus and plan a steady income after work with GRINVEST Financial Services, East Delhi and Delhi NCR."],
    intro: "Retirement can last 25 years or more, and prices keep rising throughout. Planning early helps you build enough money and turn it into a regular income later.",
    details: [["Estimate the corpus", "We start with your present expenses and account for inflation and the length of retirement."], ["Build it steadily", "We combine SIPs with the EPF, PPF, NPS or other savings that you already have."], ["Lower the risk in time", "As retirement comes closer, we discuss moving part of the money to steadier options."], ["Create an income", "We explain withdrawal plans, annuities and keeping cash for the first few years."]],
    benefits: ["Know your target number", "Prepare for rising prices", "Plan for medical costs separately", "Depend less on others"],
    faqs: [["How much do I need to retire?", "It depends on your expenses, your retirement age and inflation. Our Retirement Corpus calculator gives a first estimate, and a review with us makes it more realistic."], ["I am 45. Is it too late?", "No, but you may need to invest more, retire a little later or adjust your target. Starting now is still better than waiting."], ["What is an SWP?", "A Systematic Withdrawal Plan pays you a fixed amount from a mutual fund every month. The rest stays invested, so its value can rise or fall."]],
    calcs: ["retirement", "swp", "sip", "inflation"], note: FUND_NOTE,
  },
  {
    slug: "child-future-planning", icon: "graduation", title: "Child Future Planning", service: "Child Future Planning", short: "Secure your child’s education and future",
    heading: ["Their dreams,", "your plan."], seo: ["Child Education & Future Planning in East Delhi", "Plan for your child’s education and future with goal-based investing and protection from GRINVEST Financial Services."],
    intro: "School, college and other milestones come on fixed dates, and their costs keep rising. Starting early makes the monthly amount smaller and the plan calmer.",
    details: [["Cost of education", "Estimate what a course may cost when your child is ready for it."], ["Separate goals", "Keep education, marriage and other goals apart, each with its own time frame."], ["Protect the plan", "With enough life cover for the parents, the plan can continue even in difficult times."], ["Reduce risk near the date", "Move money gradually to steadier options as the fee date comes closer."]],
    benefits: ["Smaller monthly investments with an early start", "Less dependence on education loans", "Goals protected with life cover", "Money available close to the fee date"],
    faqs: [["When should I start?", "Soon after your child is born, if you can. If your child is older, begin now with a realistic goal."], ["Can I invest in my child’s name?", "Yes. A parent or guardian can invest in a mutual fund for a minor. The account needs new documents when the child turns 18. Many parents also invest in their own name and set the goal aside."], ["What if I stop after a few years?", "The money already invested stays invested. You can restart later, but you may need a higher monthly amount."]],
    calcs: ["education-cost", "marriage-expense", "step-up-sip"], note: FUND_NOTE,
  },
  {
    slug: "life-insurance", icon: "shield", title: "Life Insurance", service: "Life Insurance", short: "Financial protection for your loved ones",
    heading: ["Care for them,", "whatever happens."], seo: ["Life Insurance & Term Plans in East Delhi", "Understand term insurance, life cover and claims with help from GRINVEST Financial Services in East Delhi and Delhi NCR."],
    intro: "Life insurance replaces your income for your family if you are not there. The right cover can pay for daily life, loans and your children’s goals.",
    details: [["How much cover", "We estimate the need from expenses, loans, goals and savings instead of using one fixed rule."], ["Term insurance", "Pure protection: a large cover for a comparatively low premium, usually with no payout if you survive the term."], ["Savings-linked plans", "We explain their costs, lock-ins and benefits, so you can compare them with separate insurance and investment."], ["Claim support", "We help your family understand the documents and steps when they need it most."]],
    benefits: ["Income support for your family", "Loans do not become their burden", "Premiums are usually lower when you are young and healthy", "Help with the claim paperwork"],
    faqs: [["Why must I share medical details?", "The insurer decides your premium from them. Wrong or hidden information can lead to a rejected claim, so always give complete and honest answers."], ["Who should be my nominee?", "Usually your spouse, parent or child. Tell the nominee about the policy and keep the nomination up to date."], ["Is cover from my employer enough?", "It helps, but it usually ends when you leave the job. A personal policy stays with you."]],
    calcs: ["life-insurance", "goal-planning"], note: COVER_NOTE,
  },
  {
    slug: "health-insurance", icon: "heart", title: "Health Insurance", service: "Health Insurance", short: "Comprehensive health coverage",
    heading: ["Focus on recovery,", "not on bills."], seo: ["Health Insurance in East Delhi", "Compare individual and family health insurance and understand waiting periods, room rent and claims with GRINVEST Financial Services."],
    intro: "One hospital stay can use up years of savings. Health insurance pays for covered treatment, so your long-term investments stay on track.",
    details: [["Individual or family floater", "Compare a separate cover for each person with one shared cover for the family."], ["Reading the fine print", "We explain waiting periods, room-rent limits, co-payment, sub-limits and exclusions."], ["Top-up plans", "Raise a basic or employer cover at a lower cost with a top-up or super top-up policy."], ["Cashless and reimbursement", "Know which steps to follow at a network hospital and what to do at any other hospital."]],
    benefits: ["Protection against large medical bills", "Cashless treatment at network hospitals, when approved", "Cover that is separate from your job", "Help with comparison and renewal"],
    faqs: [["What is a waiting period?", "It is the time during which certain illnesses are not covered. Pre-existing diseases and some treatments often have one. It is written in the policy."], ["Cashless or reimbursement: what is the difference?", "With cashless treatment, the insurer pays the network hospital directly for approved costs. With reimbursement, you pay first and claim the money with your bills."], ["Can I move to another insurer?", "Portability lets you apply to move and carry over the credit for waiting periods. Apply well before the renewal date. The new insurer can accept or refuse the proposal."]],
    calcs: ["goal-planning", "inflation"], note: COVER_NOTE,
  },
  {
    slug: "motor-insurance", icon: "car", title: "Motor Insurance", service: "Motor Insurance", short: "Protection for your vehicle and peace of mind",
    heading: ["Drive with", "peace of mind."], seo: ["Car & Bike Insurance in East Delhi", "Get help with car and two-wheeler insurance, renewals, add-ons and claims from GRINVEST Financial Services, East Delhi."],
    intro: "Third-party cover is required by law for vehicles on Indian roads. A comprehensive policy also protects your own vehicle against accidents, theft, fire and natural events.",
    details: [["Third-party or comprehensive", "Understand what the law requires and what it leaves unprotected."], ["Useful add-ons", "Zero depreciation, engine protection, roadside assistance and return to invoice, explained with their limits."], ["Renewal on time", "A lapsed policy can mean an inspection and the loss of your No Claim Bonus."], ["Claims help", "Know what to photograph, whom to inform and which papers to keep after an accident."]],
    benefits: ["Meet the legal requirement", "Protect your car or two-wheeler", "Keep your No Claim Bonus", "Support at the time of a claim"],
    faqs: [["What is IDV?", "Insured Declared Value is the approximate current value of your vehicle. It is usually the most you can receive for a theft or a total loss."], ["What is a No Claim Bonus?", "It is a discount on the own-damage premium for claim-free years. It belongs to you and not to the vehicle, so you can usually move it to a new vehicle."], ["What should I do after an accident?", "First make sure everyone is safe. Inform the insurer soon, take photos and do not begin repairs before the insurer’s inspection. Inform the police if there is an injury, theft or damage to others."]],
    calcs: ["car-loan", "goal-planning"], note: COVER_NOTE,
  },
];

export const portfolio = {
  slug: "portfolio-management", icon: "sliders", title: "Portfolio Management", service: "Portfolio Management", short: "Structured review of your investments",
  heading: ["Know what you own", "and why."], seo: ["Portfolio Management Support", "Understand portfolio review and portfolio management services, and how GRINVEST Financial Services can assist you."],
  intro: "A portfolio review checks whether your investments still match your goals, time and risk comfort. We explain the overlaps, gaps and costs in plain language.",
  details: [["Portfolio review", "See your allocation across asset classes, sectors and fund houses."], ["Risk check", "Compare the ups and downs of your portfolio with what you can accept."], ["Costs and overlap", "Find schemes that hold the same things, and understand what you pay."], ["Rebalancing discussion", "Discuss how to bring the mix back to your plan. You make every decision."]],
  benefits: ["A clearer view of risk", "Fewer duplicate investments", "Decisions linked to your goals"],
  faqs: [["What is a Portfolio Management Service (PMS)?", "A PMS is a separate service in which a SEBI-registered portfolio manager runs an individual portfolio for a client. SEBI sets a minimum investment and strict rules for it."], ["Will GRINVEST trade for me?", "Ask us for the registration details of the entity that would provide any managed service, before you sign or pay. We share only services that are properly authorised."]],
  calcs: ["cagr", "lumpsum"], note: `Portfolio management services are available only through appropriately authorised entities. ${FUND_NOTE}`,
};

export const corporate = [
  ["users", "Corporate Financial Wellness", "Help your people feel in control of their money.", ["Employee Financial Awareness", "Financial Planning Workshops", "SIP Awareness Sessions", "Financial Literacy Programs"]],
  ["shield", "Employee Insurance Solutions", "Group cover that supports employees and their families.", ["Group Health Insurance", "Group Term Life Insurance", "Group Personal Accident Insurance", "Employee Protection Solutions"]],
  ["chart", "Employee Investment & Retirement Planning", "Education that helps employees prepare for the future.", ["Investment Awareness", "Retirement Planning Education", "Long-Term Financial Planning"]],
  ["briefcase", "Business Owner Financial Planning", "Keep personal wealth and business risk apart.", ["Personal Wealth Planning", "Life and Health Insurance", "Business Financial Protection"]],
  ["layers", "Corporate Risk Protection", "Prepare your organisation for the unexpected.", ["Group Insurance Solutions", "Employee Protection Solutions"]],
];
export const corporateFaqs = [
  ["How many employees do we need for group insurance?", "Insurers set their own minimum group size, and it can be quite small. Tell us your team size, and we will check which options are available."],
  ["Can the sessions be held at our office?", "Yes, we can discuss sessions at your office or online, in English or Hindi. The format depends on your team size and location."],
  ["Will employees be pushed to buy products?", "Awareness sessions are for education. An employee who wants personal help can contact us separately."],
  ["What information do you need for a group insurance quote?", "Usually the number of employees, their ages, the cover you want and past claims, if any. Please do not send employee health records through the website form."],
];
