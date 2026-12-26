// Everything that can be changed under Admin > Website Pages, with the original text and pictures.
// A page has sections, a section has fields. The first start copies all of it into the "pages" table, and the website reads it from there.
// {location}, {email}, {phone} and {officer} are replaced with the values from Website Settings.
import { calculators } from "@/lib/calculators";
import { cardArt, pageArt } from "@/lib/art";
import { picturesOf } from "./check";
import { legalPages } from "./legal";
import { corporate, corporateFaqs, portfolio, services } from "./services";

const line = (key, label, def = "", more) => ({ key, label, type: "line", max: 160, def, ...more });
const area = (key, label, def = "", more) => ({ key, label, type: "area", max: 1200, def, ...more });
/** A heading. A new line in the field is a new line on the page. */
const head = (def, label = "Heading") => ({ key: "title", label, type: "head", max: 160, def });
const gold = (def) => line("accent", "Heading, gold part", def, { optional: true });
const pic = (key, label, def, help) => ({ key, label, type: "pic", def, help });
const icon = (def) => ({ key: "icon", label: "Icon", type: "icon", def });
const lines = (key, label, def, more) => ({ key, label, type: "lines", max: 200, most: 12, def, ...more });
/** A list of cards. `rows` are the original values in the order of `of`. */
const many = (key, label, one, of, rows, more) => ({ key, label, type: "many", one, of, most: 12, least: 1, def: rows.map((r) => Object.fromEntries(of.map((f, i) => [f.key, r[i]]))), ...more });
const fixed = { fixed: true };
const section = (id, title, fields, more) => ({ id, title, fields, ...more });

const art = (name) => `/images/art/${name}.webp`;
const PNG = "A PNG with a transparent background looks best.";
const seo = (title, desc) => section("seo", "Google search", [line("title", "Page title", title, { help: "Shown in Google and on the browser tab. Best up to 60 characters." }), area("desc", "Description", desc, { max: 320, help: "Shown below the title in Google. Best up to 155 characters." })]);
const hero = (kicker, title, accent, text, more = []) => section("hero", "Top banner", [line("kicker", "Name in the path line", kicker), head(title), gold(accent), area("text", "Text", text), ...more]);
const enquiry = (title, accent, text = "Share a few details, and the GRINVEST team will contact you.") => section("enquiry", "Enquiry form panel", [head(title), gold(accent), area("text", "Text", text)], { hide: true });
const button = (key, def) => line(key, "Button", def, { max: 60 });
const question = [line("q", "Question", "", { max: 200 }), area("a", "Answer")];
const point = [line("title", "Title"), area("text", "Text")];

const main = [
  {
    slug: "home", name: "Home", view: "/", group: "Main pages", icon: "house",
    sections: [
      seo("GRINVEST Financial Services LLP | Wealth Management in East Delhi", "Mutual funds, SIP, insurance, retirement and corporate financial planning for individuals, families and organizations in East Delhi and Delhi NCR."),
      section("layout", "Order of sections", [{
        key: "order", label: "Sections of the home page", type: "order", help: "Move a section up or down, or hide it. The top banner always stays first.",
        def: [["about", "About GRINVEST"], ["services", "Services"], ["planning", "Process and mutual funds"], ["stocks", "Share market"], ["sip", "Scan to start a SIP"], ["calculators", "Calculators"], ["corporate", "Corporate"], ["assistant", "AI assistant and privacy"], ["guide", "Gaurav Thakur and why GRINVEST"], ["reviews", "Testimonials"], ["blog", "Blog"], ["faq", "FAQ"], ["contact", "Get in touch"], ["cta", "Last banner"]].map(([id, name]) => ({ id, name, on: true })),
      }]),
      section("hero", "Top banner", [
        line("kicker", "Small line above", "GRINVEST Financial Services LLP"), head("Build, Protect &\nGrow"), gold("Your Wealth"), line("after", "Heading, last line", "with Expert Guidance", { optional: true }),
        lines("topics", "Topics in one line", ["Mutual Funds", "Wealth Management", "Insurance", "Financial Planning", "Corporate Solutions"], { most: 6 }), line("services", "Second button", "Explore Our Services", { max: 60 }), line("consult", "Third button", "Plan a Consultation", { max: 60 }),
        pic("person", "Photo of the person", "/images/man.webp", PNG), pic("back", "Picture behind the person", "/images/office.webp"), line("name", "Name on the card", "Gaurav Thakur"), line("role", "Role on the card", "Wealth Manager"),
      ]),
      section("stats", "Number strip", [
        line("clients", "Below the number of clients", "Happy Clients"), line("years", "Below the years of experience", "Years of Expertise"), line("calcs", "Below the 20 calculators", "Financial Calculators"),
        line("a", "Fourth, big words", "End-to-End"), line("aText", "Fourth, small words", "Financial Solutions"), line("b", "Fifth, big words", "Trust &"), line("bText", "Fifth, small words", "Transparency"),
      ], { help: "The numbers themselves are under Website Settings > Home page." }),
      section("about", "About GRINVEST", [
        line("pill", "Label", "About GRINVEST"), head("Your Partner in\nWealth Creation &"), gold("Financial Security"),
        area("text", "Text", "GRINVEST Financial Services LLP is a trusted financial services firm focused on helping individuals, families and organizations achieve their long-term financial goals through disciplined investment, risk protection and holistic financial planning."),
        pic("photo", "Photo", "/images/family.webp"), line("alt", "Photo in words, for blind visitors and Google", "A happy family in their garden"), pic("plant", "Small picture on the right", "/images/plant.webp", PNG),
        many("items", "Small cards", "card", [icon("handshake"), { ...head("", "Text, on two lines") }], [["handshake", "Client-First\nApproach"], ["target", "Goal-Based\nPlanning"], ["chart", "Long-Term\nWealth Creation"], ["filecheck", "Regulatory\nCompliance"], ["shieldcheck", "Ethical &\nTransparent"]], fixed),
      ]),
      section("services", "Services", [line("pill", "Label", "Our Services"), head("Comprehensive Financial Solutions"), area("text", "Text", "A complete range of investment, insurance and wealth management services for individuals, families and organizations."), button("button", "View All Services")], { help: "To add, hide, move or change the cards, open Services in the menu on the left." }),
      section("process", "Process circle", [
        line("pill", "Label", "Our Approach"), head("A Simple & Structured\nFinancial Planning Process"), area("text", "Text", "A goal-driven approach to help you build, protect and grow your wealth."), button("button", "Know Our Process"),
        many("steps", "Four steps", "step", [head("", "Text, on two lines")], [["Understand\nYour Goals"], ["Create a\nPersonalized Plan"], ["Implement\n& Monitor"], ["Review\n& Grow"]], fixed),
      ]),
      section("funds", "Mutual fund insights", [line("pill", "Label", "Mutual Funds"), head("Live Mutual Fund Insights"), area("text", "Text", "Latest official NAVs, past returns and comparison for all fund houses."), button("button", "Explore Mutual Funds")], { help: "The three example funds are under Website Settings > Home page." }),
      section("stocks", "Share market", [line("pill", "Label", "Share Market"), head("Stock Market"), gold("Watch"), area("text", "Text", "Follow the Sensex and large companies, with charts from one month to many years."), button("button", "See Full Market Page")]),
      section("sip", "Scan to start a SIP", [
        line("pill", "Label", "Start Your SIP"), head("Scan &"), gold("Start Your SIP"), area("text", "Text", "Scan the QR code to open the GRINVEST page on AssetPlus and begin your SIP online."),
        many("steps", "Three steps", "step", [icon("camera"), ...point], [["camera", "Open camera", "Use the camera on your phone"], ["scan", "Scan the code", "Point it at the QR code and open the link"], ["person", "Enter details", "Add your name and phone number to proceed"]], { most: 4 }),
        line("hint", "Text next to the button", "Already on your phone? Just tap the button."), line("qrTitle", "Below the QR code", "Scan to Start Your SIP"), line("qrText", "Below the QR code, small", "Use your phone camera"),
      ], { help: "The SIP link and the QR code are under Menu & Footer > SIP link and QR code." }),
      section("calculators", "Calculators", [head("Powerful\nFinancial Calculators"), area("text", "Text", "Plan, calculate and make informed financial decisions with our comprehensive calculator suite."), button("button", "Explore All Calculators"), pic("picture", "Picture", "/images/calculator.webp", PNG)]),
      section("corporate", "Corporate", [
        line("pill", "Label", "For Organizations"), head("Corporate Financial Solutions"), area("text", "Text", "Comprehensive financial wellness and protection solutions for organizations and their employees."), button("button", "Partner With GRINVEST"),
        pic("photo", "Photo", "/images/corporate.webp"), line("alt", "Photo in words", "Three business people in a meeting overlooking the city at sunrise"),
        many("items", "Five solutions", "solution", [icon("users"), line("title", "Text")], [["users", "Employee Financial Wellness"], ["shieldcheck", "Group Insurance Solutions"], ["chart", "Employee Investment & Retirement Planning"], ["briefcase", "Business-Owner Financial Planning"], ["layers", "Corporate Risk Protection"]], fixed),
      ]),
      section("assistant", "AI assistant", [
        head("AI Financial Assistant"), area("text", "Text", "Get quick, easy and educational answers to your financial questions in English, Hindi or Hinglish."), lines("points", "Points", ["Mutual Funds & SIP Guidance", "Financial Planning Queries", "Insurance & Goal Planning", "Basic Calculations & Concept Clarity"], { most: 5 }),
        button("button", "Ask a Question"), line("more", "Link", "Learn more", { max: 60 }), pic("picture", "Picture", "/images/robot-2.webp", PNG), line("bot", "Sample chat: assistant", "How can I help you today?", { max: 40 }), line("user", "Sample chat: visitor", "SIP kya hota hai?", { max: 40 }),
      ]),
      section("privacy", "Privacy", [
        head("Your Data. Your Privacy.\nOur Responsibility."), area("text", "Text", "We are committed to keeping your information safe, confidential and used only for providing financial services."), pic("picture", "Picture", "/images/shield.webp", PNG),
        many("items", "Four points", "point", [icon("shieldcheck"), line("title", "Text", "", { max: 40 })], [["shieldcheck", "Data Security"], ["lock", "Confidentiality"], ["eye", "Limited Use"], ["sliders", "Your Control"]], fixed),
      ]),
      section("guide", "About Gaurav Thakur", [
        line("pill", "Label", "Meet Your Guide"), head("About"), gold("Gaurav Thakur"), line("role", "Role", "Wealth Manager, GRINVEST Financial Services LLP"),
        area("text", "Text", "Based in {location}, Gaurav helps individuals, families and businesses with investments, insurance and long-term planning. First understand the person, then the goal, and only then the product."), button("button", "Read More"), pic("photo", "Photo", "/images/man.webp", PNG),
      ]),
      section("why", "Why choose GRINVEST", [
        head("Why choose"), gold("GRINVEST?"),
        many("items", "Reasons", "reason", [icon("handshake"), ...point], [["handshake", "Advice that starts with you", "We listen first, then talk about products."], ["eye", "Clear about risk and cost", "You hear the downsides too, in plain language."], ["repeat", "Regular reviews", "We check your plan again when life or markets change."], ["lock", "Private by design", "Your details are encrypted and used only to help you."]], { most: 6 }),
        line("clients", "Blue strip, after the number of clients", "Happy Clients"), line("strip", "Blue strip, text", "Building Financial Confidence & Long-Term Relationships"),
      ]),
      section("reviews", "Testimonials", [head("Client Testimonials"), area("text", "Text", "Hear from our valued clients about their experience with GRINVEST.", { help: "With three genuine reviews, the average rating is shown here instead." }), button("button", "Write a Review"), area("empty", "Text while there are no reviews", "Are you a GRINVEST client? Be the first to share your experience."), area("popup", "Text in the review popup", "Please do not include phone numbers, policy numbers, investment amounts or other private details.")]),
      section("blog", "Blog", [head("Latest Insights & Blogs"), area("text", "Text", "Financial knowledge, market insights and planning tips for a better tomorrow."), button("button", "View All Blogs")]),
      section("faq", "FAQ", [line("pill", "Label", "FAQ"), head("Questions people"), gold("often ask"), area("text", "Text", "Short and clear answers. If you do not find yours, please ask us."), button("button", "See All Questions")], { help: "The questions themselves are under FAQs." }),
      section("contact", "Get in touch", [line("pill", "Label", "Contact Us"), head("Get in"), gold("Touch"), area("text", "Text", "Have a question about investments, insurance or planning? Share a few details and the GRINVEST team will contact you."), area("note", "Small text", "Your details are used only to respond to your enquiry.")]),
      section("cta", "Last banner", [head("Let’s Plan, Invest and"), gold("Grow Together"), area("text", "Text", "Take the next step towards your financial goals with expert guidance from GRINVEST."), line("email", "Second button", "Email Us", { max: 60 }), pic("photo", "Photo", "/images/cta.webp", "A wide picture looks best.")]),
    ],
  },
  {
    slug: "about", name: "About Us", view: "/about", group: "Main pages", icon: "person",
    sections: [
      seo("About GRINVEST & Gaurav Thakur", "Meet GRINVEST Financial Services LLP and Wealth Manager Gaurav Thakur in East Delhi: client-first, goal-based and transparent financial guidance."),
      hero("About Us", "Money decisions,", "made clear", "GRINVEST Financial Services LLP helps individuals, families and organisations to invest with discipline, protect what matters and plan for the long term.", [pic("photo", "Large photo", "/images/hero-family.webp", "A wide picture with the people on the right looks best."), line("alt", "Photo in words", "A happy family in their garden")]),
      section("guide", "About Gaurav Thakur", [
        line("pill", "Label", "Meet your guide"), head("About"), gold("Gaurav Thakur"),
        lines("text", "Paragraphs", ["Gaurav Thakur is the Wealth Manager at GRINVEST Financial Services LLP, based in {location}. He works with salaried families, professionals and business owners on investments, insurance and long-term planning.", "His approach is simple: first understand the person, then the goal, and only then the product. He explains the risks as clearly as the benefits, so that you can decide with confidence.", "You will speak to the same person when you begin, when you review your plan and when your family needs help."], { max: 1200, most: 8, long: true }),
        button("button", "See Our Process"), pic("photo", "Photo", "/images/man.webp", PNG), line("name", "Name below the photo", "Gaurav Thakur"), line("role", "Role below the photo", "Wealth Manager, GRINVEST"),
      ], { hide: true }),
      section("values", "What you can expect", [
        line("pill", "Label", "Why choose GRINVEST?"), head("What you can"), gold("expect from us"),
        many("items", "Cards", "card", [pic("picture", "Picture", art("handshake"), PNG), ...point], [[art("handshake"), "Client first", "We begin with your situation and your goals, and not with a product."], [art("target"), "Goal based", "Every investment and policy should have a purpose and a date."], [art("coins"), "Long term", "We prefer steady habits to quick tips."], [art("search"), "Transparent", "We explain costs, risks and commissions in plain language."], [art("document"), "Compliant", "We follow the rules for each product, and we never promise returns."], [art("shield"), "Confidential", "Your personal information stays private and is used only to help you."]]),
      ], { hide: true }),
      section("promise", "Blue banner", [head("Building financial confidence and"), gold("long-term relationships"), area("text", "Text", "We aim to stay in touch, in good markets and in difficult ones.")], { hide: true }),
      enquiry("Say hello to", "GRINVEST"),
    ],
  },
  {
    slug: "our-process", name: "Our Process", view: "/our-process", group: "Main pages", icon: "repeat",
    sections: [
      seo("Our Financial Planning Process", "How GRINVEST works with you: understand your goals, create a plan, put it into action and review it regularly."),
      hero("Our Process", "Four steps,", "no surprises", "Good planning is simple, regular and personal. This is how we work with you from the first talk to the yearly review."),
      section("steps", "Steps", [many("items", "Steps", "step", [pic("picture", "Picture", art("target"), PNG), ...point, line("get", "What the client gets")], [
        [art("target"), "Understand your goals", "We talk about your family, income, expenses, loans and plans. We also discuss how you feel about risk.", "You get: a clear list of goals with dates and amounts."],
        [art("document"), "Create a personalised plan", "We look at your present investments and cover, find the gaps and discuss suitable options with their risks and costs.", "You get: a simple plan that you can question and change."],
        [art("handshake"), "Implement and monitor", "When you decide, we help with KYC, forms, SIPs and policies. You approve every step.", "You get: your documents and one point of contact."],
        [art("pie"), "Review and grow", "We review progress regularly and after big changes in your life, and adjust the plan with you.", "You get: a plan that stays up to date."],
      ], { most: 4, least: 2 })]),
      section("meet", "Before we meet", [head("Before we"), gold("meet"), lines("items", "Points", ["A rough idea of your monthly income and expenses", "A list of your investments, loans and policies", "Your goals, even if they are not clear yet", "Your questions, all of them"])], { hide: true }),
      section("never", "What we will never do", [head("What we will"), gold("never do"), lines("items", "Points", ["Promise or guarantee a return", "Ask for your password, PIN or OTP", "Rush you into a decision", "Share your information without permission"])], { hide: true }),
      enquiry("Take the", "first step"),
    ],
  },
  {
    slug: "contact", name: "Contact", view: "/contact", group: "Main pages", icon: "phone",
    sections: [
      seo("Contact GRINVEST in East Delhi", "Contact GRINVEST Financial Services LLP for mutual funds, insurance and financial planning in East Delhi and Delhi NCR."),
      hero("Contact", "Let’s talk about", "your goals", "Send us a few details, and our team will get in touch with you. No pressure, only a clear conversation.", [button("ask", "Ask the AI Assistant")]),
      section("card", "Blue contact card", [head("Get in"), gold("touch"), pic("picture", "Picture", art("phone"), PNG)], { help: "Email, phone, WhatsApp and address are under Website Settings." }),
      enquiry("Send us", "your enquiry"),
    ],
  },
  {
    slug: "faq", name: "FAQ", view: "/faq", group: "Main pages", icon: "help",
    sections: [
      seo("Frequently Asked Questions", "Answers about SIPs, mutual funds, KYC, insurance, data privacy and working with GRINVEST Financial Services."),
      hero("FAQ", "Good questions,", "simple answers", "Start here. If your question is missing, ask the AI assistant or our team.", [pic("left", "Picture on the left", art("search"), PNG), pic("right", "Picture on the right", art("question"), PNG)]),
      enquiry("Still have", "a question?"),
    ],
  },
  {
    slug: "reviews", name: "Reviews", view: "/reviews", group: "Main pages", icon: "star",
    sections: [
      seo("Client Reviews", "Read reviews from GRINVEST clients, or share your own experience."),
      hero("Reviews", "What clients", "say about us", "Reviews on this page come from clients. We check them for spam and private details, and we do not change their meaning.", [button("button", "Write a Review"), pic("picture", "Picture while there are no reviews", art("reviews"), PNG)]),
      section("list", "Reviews", [area("empty", "Text while there are no reviews", "There are no reviews here yet. Be the first to share your experience.")]),
      section("write", "Write a review", [head("Write a"), gold("review"), area("text", "Text", "Tell others about your experience with GRINVEST. Please do not include phone numbers, policy numbers, investment amounts or other private details."), area("note", "Second text", "To change or remove your review later, please contact us."), pic("picture", "Picture", art("handshake"), PNG)]),
    ],
  },
  {
    slug: "blog", name: "Blog", view: "/blog", group: "Main pages", icon: "book",
    sections: [
      seo("Blog: Money Made Simple", "Easy guides on mutual funds, SIP, retirement, insurance and family financial planning from GRINVEST."),
      hero("Blog", "Money,", "made simple", "Short guides on investing, insurance and planning, written in everyday language.", [pic("photo", "Picture behind the text", "/images/hero-desk.webp"), line("newest", "Label of the newest article", "Newest article", { max: 40 })]),
      section("list", "Articles", [head("More"), gold("articles"), area("empty", "Text while there are no articles", "New articles are on their way. Please visit again soon.")], { help: "The articles themselves are under Blog." }),
    ],
  },
  {
    slug: "ai-assistant", name: "AI Assistant", view: "/ai-assistant", group: "Main pages", icon: "bot",
    sections: [
      seo("AI Financial Assistant", "Ask the GRINVEST AI Assistant about SIPs, mutual funds, insurance, loans and calculators in English, Hindi or Hinglish."),
      hero("AI Assistant", "Ask in your", "own words", "Our AI assistant explains finance in simple English, Hindi or Hinglish, at any hour. It can look up a NAV, run a calculator and pass your enquiry to our team.", [button("button", "Start a Chat"), pic("picture", "Picture", "/images/robot-2.webp", PNG)]),
      section("chat", "Sample chat", [line("name", "Name", "GRINVEST AI Assistant"), line("one", "Visitor", "SIP kya hota hai?"), area("two", "Assistant", "SIP mein aap har mahine ek fixed amount mutual fund mein invest karte hain.", { max: 200 }), line("three", "Visitor again", "₹5,000 se start kar sakte hain?")]),
      section("topics", "Questions to tap", [
        line("pill", "Label", "Try asking"), head("Tap a question"), gold("to begin"), button("button", "Ask this"),
        many("items", "Cards", "card", [icon("help"), line("title", "Title"), line("q", "Question for the assistant", "", { max: 200 })], [["graduation", "Learn the basics", "Compounding aur SIP ko simple example se samjhao."], ["chart", "Understand a fund", "What is the latest NAV of UTI Nifty 50 Index Fund?"], ["calculator", "Use a calculator", "If I invest ₹10,000 every month for 15 years at 12%, what could it become?"], ["target", "Plan a goal", "मेरे बच्चे की पढ़ाई के लिए प्लान कैसे शुरू करूँ?"], ["shieldcheck", "Insurance terms", "What is the difference between a top-up and a super top-up plan?"], ["help", "Reach our team", "Mujhe GRINVEST team se baat karni hai."]]),
      ]),
      section("note", "Disclaimer", [line("title", "Bold start", "AI financial disclaimer:"), area("text", "Text", "Information provided by the GRINVEST AI Assistant is for general educational and informational purposes only. It does not constitute personalized investment advice or a guarantee of returns. Mutual Fund investments are subject to market risks. Please read all scheme-related documents carefully before investing.")]),
    ],
  },
];

const funds = [
  {
    slug: "mutual-funds", name: "NAV & Scheme Search", view: "/mutual-funds", group: "Mutual funds", icon: "search",
    sections: [
      seo("Mutual Fund NAV Today: Search All Schemes", "Search the latest NAV of mutual fund schemes from all fund houses in India, with official AMFI data, categories, history and comparison."),
      hero("NAV & Search", "Find any fund,", "see its latest NAV", "Official NAVs of schemes from all fund houses, updated through the day. Search, filter, and open a scheme for its history and past returns.", [pic("picture", "Picture", art("navsearch"), PNG)]),
    ],
  },
  {
    slug: "compare", name: "Compare Funds", view: "/mutual-funds/compare", group: "Mutual funds", icon: "layers",
    sections: [
      seo("Compare Mutual Funds", "Compare the NAV, category and past returns of up to three mutual fund schemes side by side."),
      hero("Compare", "Put funds", "side by side", "Choose up to three schemes and compare their category, NAV and past returns. Compare funds of the same category for a fair picture."),
      section("note", "Note below the table", [area("text", "Text", "Returns are calculated from past NAVs and shown only for the Growth option. Benchmark, fund size, expense ratio, Riskometer, fund manager and portfolio are not part of our data source. Please compare them in the factsheets of the fund houses. A higher past return does not make a fund the right choice.")]),
    ],
  },
  {
    slug: "amcs", name: "Fund Houses", view: "/mutual-funds/amcs", group: "Mutual funds", icon: "briefcase",
    sections: [
      seo("Mutual Fund Houses (AMCs) in India", "All fund houses with active schemes in India: number of funds, categories and official website links."),
      hero("Fund Houses", "Every fund house,", "one directory", "An Asset Management Company (AMC) runs the schemes of a mutual fund. Open one to see its schemes, or visit its website for factsheets."),
    ],
  },
  {
    slug: "market", name: "Market Information", view: "/mutual-funds/market", group: "Mutual funds", icon: "chart",
    sections: [
      seo("Market Information: Nifty 50, Sensex & More", "What the Nifty 50, Sensex, Midcap and Smallcap indices mean, where to see official values, and the NAVs of index funds that follow them."),
      hero("Market Information", "Understand", "the market", "A market index shows how a group of companies is doing. Many funds follow an index or compare themselves with one.", [button("button", "See the Charts"), pic("photo", "Picture behind the text", "/images/hero-market.webp", "A dark, wide picture looks best.")]),
      section("watch", "Stock market watch", [head("Stock market watch"), area("text", "Text", "Choose an index or a company to see its chart.")]),
      section("indices", "What the indices mean", [head("What the indices mean"), many("items", "Indices", "index", [line("title", "Name"), area("text", "Text"), { key: "exchange", label: "Exchange", type: "pick", options: ["NSE", "BSE"], def: "NSE" }], [["Nifty 50", "50 large companies from many sectors, listed on the National Stock Exchange.", "NSE"], ["Sensex", "30 large and well-known companies, listed on BSE.", "BSE"], ["Nifty Midcap 150", "150 medium-sized companies. They can grow faster than large ones, but they also fall more.", "NSE"], ["Nifty Smallcap 250", "250 smaller companies. Expect the largest ups and downs here.", "NSE"]])]),
      section("note", "Note about prices", [area("text", "Text", "The charts show end-of-day BSE prices. Live prices and the Nifty indices need a licence from the exchanges, so please use the links above for their official values.")]),
      section("index", "Index funds", [head("Index funds that follow Nifty indices"), area("text", "Text", "An index fund buys the companies of its index. This is a sample list by name, and not a recommendation.")]),
    ],
  },
  {
    slug: "calculators", name: "Calculators", view: "/calculators", group: "Main pages", icon: "calculator",
    sections: [
      seo("20 Free Financial Calculators", "SIP, lumpsum, SWP, retirement, goal, inflation, EMI, home loan and more: 20 free calculators with charts and clear assumptions."),
      hero("Calculators", "See the numbers", "before you decide", "20 free calculators with instant results, charts and clear assumptions. You do not need to sign up.", [button("button", "Help Me Choose"), pic("picture", "Picture", "/images/calculator.webp", PNG)]),
      section("groups", "Headings of the groups", [line("Investment", "Investment", "Investment calculators"), line("Planning", "Planning", "Financial planning calculators"), line("Loan", "Loans", "Loan calculators"), area("note", "Note at the end", "All results are estimates based on the numbers you enter. They are not advice or a guarantee. Actual returns depend on the market, and lenders and insurers use their own rules.")]),
      section("each", "Text of every calculator", calculators.flatMap((c) => [line(`${c.slug}-blurb`, `${c.name}: short text on the card`, c.blurb), area(`${c.slug}-about`, `${c.name}: text on its page`, c.about, { max: 600 })])),
      section("single", "On every calculator page", [
        line("assume", "First heading", "What this estimate assumes"), area("note", "Note for investments", "This is an estimate for education. It is not advice or a guarantee. Mutual fund investments are subject to market risks."), area("loan", "Note for loans", "This is an estimate and not a loan offer. Your lender decides the rate, the charges and the amount."),
        line("next", "Second heading", "What next?"), area("text", "Text", "Change one number at a time to see what matters most. Our team or the AI assistant can explain the result."), button("ask", "Explain This"), line("related", "Third heading", "Related calculators"), line("all", "Last button", "All 20 Calculators", { max: 60 }),
      ]),
    ],
  },
];

const service = (s) => ({
  slug: s.slug, name: s.title, view: `/${s.slug}`, group: "Services", icon: s.icon,
  sections: [
    seo(...s.seo),
    section("card", "Name and card", [line("title", "Name of the service", s.title, { max: 60 }), line("short", "Short text on the cards", s.short, { max: 100 }), pic("picture", "Picture, also in the top banner", art(s.art || pageArt[s.slug]), PNG), icon(s.icon)], { help: "Used in the menu, on the home page, on the Services page and here." }),
    section("hero", "Top banner", [head(s.heading[0]), gold(s.heading[1]), area("text", "Text", s.intro), { key: "sip", label: "Start Your SIP button", type: "switch", def: Boolean(s.sip) }]),
    section("benefits", "How it helps you", [line("title", "Heading", "How it helps you"), lines("items", "Points", s.benefits, { most: 8, help: "The first three are also on the Services page." })]),
    section("details", "What we cover", [line("pill", "Label", "What we cover"), head("How we can"), gold("work together"), many("items", "Cards", "card", [...point, pic("picture", "Picture", art("target"), PNG)], s.details.map(([t, d], i) => [t, d, art((s.cards || cardArt[s.slug])[i])]), { most: 8 })], { hide: true }),
    section("calcs", "Calculators", [line("pill", "Label", "Plan it yourself"), head("Helpful"), gold("calculators"), { key: "list", label: "Calculators to show", type: "checks", most: 8, def: s.calcs, options: calculators.map((c) => [c.slug, c.name]) }], { hide: true }),
    section("faqs", "Questions", [head("Questions people"), gold("often ask"), many("items", "Questions", "question", question, s.faqs)], { hide: true }),
    enquiry("Ask us about", s.title),
    section("note", "Risk note", [area("text", "Text", s.note)], { help: "This note is needed for compliance. Please check changes with the person responsible for it." }),
  ],
});

/** The page of a service that was added in the admin panel. It starts with general texts, which the team then changes. */
export const ownService = ({ slug, title, short, intro, icon: mark }) => service({
  slug, title, short, icon: mark, art: "handshake", cards: ["search", "document", "handshake", "calendar"], calcs: ["sip", "goal-planning", "inflation", "retirement"],
  heading: ["Clear guidance on", title.replace(/\b[A-Z][a-z]+/g, (w) => w.toLowerCase())], seo: [`${title} in East Delhi`, `${short.replace(/[.\s]+$/, "")}. Guidance from GRINVEST Financial Services in East Delhi and Delhi NCR.`],
  intro: intro || `GRINVEST Financial Services helps you to understand ${title}, compare the options and decide with confidence. We explain the risks and costs in plain language.`,
  benefits: ["Explained in plain language", "Options that fit your goals and budget", "Help with forms and documents", "One point of contact for your questions"],
  details: [["Understand your need", "We talk about your situation, your goals and your budget before we discuss any product."], ["Compare the options", "We look at suitable options together, with their benefits, costs and risks."], ["Help with the paperwork", "We tell you which documents are needed and help you to complete the forms."], ["Stay in touch", "We remain available for questions and review your plan when something changes."]],
  faqs: [["How do I start?", "Share a few details in the form on this page. Our team will contact you to understand what you need."], ["Which documents are needed?", "It depends on the product. Our team will tell you after the first conversation. Please do not send PAN, Aadhaar or bank details through the website form."]],
  note: "The information on this page is for general education. It is not personal advice or a guarantee of returns or acceptance. Please read all product documents carefully before you decide.",
});

const servicePages = [
  {
    slug: "services", name: "Services", view: "/services", group: "Services", icon: "layers",
    sections: [
      seo("Financial Services in East Delhi & Delhi NCR", "Mutual funds, SIP, wealth management, retirement, child planning, life, health and motor insurance and corporate solutions from GRINVEST."),
      hero("Services", "Every part of your", "financial life", "Choose a service to see how it works, what to check and the questions people ask most.", [pic("stand", "Stand below the cards", "/images/hero-stand.webp", PNG)]),
      section("corporate", "Corporate card", [line("title", "Name", "Corporate Financial Solutions"), line("text", "Short text", "Wellness, insurance and protection for organisations"), pic("picture", "Picture", art("corporate"), PNG)], { help: "To add, hide, move or change the other cards, open Services in the menu on the left." }),
      enquiry("Not sure", "where to begin?", "Tell us what is on your mind. We will help you find the right place to start."),
    ],
  },
  ...[...services, portfolio].map(service),
  {
    slug: "corporate-solutions", name: "Corporate Solutions", view: "/corporate-solutions", group: "Services", icon: "briefcase",
    sections: [
      seo("Corporate Financial Solutions & Group Insurance", "Employee financial wellness, group health and term insurance, retirement education and business-owner planning for companies in Delhi NCR."),
      hero("Corporate Solutions", "Financially secure people build", "stronger workplaces", "From awareness sessions to group insurance, we help organisations take care of their people and protect the business.", [button("button", "Partner With GRINVEST"), pic("photo", "Photo", "/images/corporate.webp"), line("alt", "Photo in words", "Three business people in a meeting")]),
      section("ways", "Ways we support you", [line("pill", "Label", "For organisations"), head("Five ways we can"), gold("support you"), many("items", "Cards", "card", [...point, lines("points", "Points", [], { most: 8 }), pic("picture", "Picture", art("shield"), PNG)], corporate.map(([, t, d, list], i) => [t, d, list, art(["pie", "shield", "piggy", "handshake", "layers"][i])]), { least: 3 })]),
      section("faqs", "Questions", [head("Questions from"), gold("employers"), many("items", "Questions", "question", question, corporateFaqs)], { hide: true }),
      enquiry("Partner with GRINVEST.", "Let’s build financially secure workplaces.", "Tell us about your organisation. We will contact you to understand what your team needs."),
      section("note", "Risk note", [area("text", "Text", "Insurance is subject to the terms, conditions and exclusions of the policy, and to acceptance by the insurer. Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.")]),
    ],
  },
];

const legal = Object.entries(legalPages).map(([slug, p]) => ({
  slug, name: p.title, view: `/${slug}`, group: "Legal pages", icon: "document", owner: true,
  sections: [section("page", "Page", [
    line("title", "Title", p.title), area("desc", "Description, also for Google", p.desc, { max: 320 }),
    { key: "body", label: "Text", type: "body", max: 40_000, def: (s) => p.body({ email: "{email}", phone: s.phone && "{phone}", officer: s.officer && "{officer}" }), help: "Start a heading with ##, a point with -, and put ** around bold words. A link looks like [text](/contact). {email} and {phone} are filled in from Website Settings." },
  ], { help: "Please have legal text checked before you change it." })],
}));

const shared = {
  slug: "shared", name: "Menu & Footer", view: "/", group: "Whole website", icon: "sliders", owner: true,
  sections: [
    section("menu", "Menu", [
      line("home", "Home", "Home"), line("about", "About Us", "About Us"), line("services", "Services", "Services"), 
      line("mutual-funds-sip", "Mutual Funds & SIP", "Mutual Funds & SIP"), line("funds-about", "Mutual Funds: About", "About Mutual Funds & SIP"), line("mutual-funds", "Mutual Funds: Search", "NAV & Scheme Search"), line("compare", "Mutual Funds: Compare", "Compare Funds"), line("amcs", "Mutual Funds: Fund houses", "Fund Houses (AMCs)"), line("market", "Mutual Funds: Market", "Market Information"),
      line("calculators", "Calculators", "Calculators"), line("corporate-solutions", "Corporate", "Corporate"), line("blog", "Blog", "Blog"), line("faq", "FAQ", "FAQ"), line("contact", "Contact", "Contact"),
    ].map((f) => ({ ...f, max: 40 })), { help: "The names in the top menu. Short names fit best. The names below Services come from your services." }),
    section("buttons", "Buttons on every page", [line("book", "Consultation", "Book a Consultation"), line("whatsapp", "WhatsApp", "WhatsApp Us"), line("call", "Call", "Call Now"), line("sip", "SIP", "Start Your SIP")].map((f) => ({ ...f, max: 40 }))),
    section("sip", "SIP link and QR code", [{ key: "link", label: "Link of the Start Your SIP button", type: "url", max: 300, def: "https://www.assetplus.in/mfd/ARN-159547", help: "A full link that starts with https://" }, pic("qr", "QR code", "/images/sip-qr.svg", "If you change the link, upload the QR code of the new link too, and test it with a phone.")]),
    section("enquiry", "Enquiry form panel", [area("note", "Small text", "Your details are used only to respond to your enquiry."), pic("picture", "Picture", art("chart"), PNG)]),
    section("footer", "Footer", [head("Your Partner for\nMutual Funds, Wealth Management, Insurance and Financial Planning.", "Text below the logo"), line("links", "First column", "Quick Links"), line("solutions", "Second column", "Solutions"), line("contact", "Third column", "Contact Us"), line("social", "Fourth column", "Stay Connected"), line("rights", "Last line", "© 2026 GRINVEST Financial Services LLP. All Rights Reserved.")], { help: "Contact details and social links are under Website Settings." }),
    section("missing", "Page not found (404)", [head("This page took a"), gold("different path"), area("text", "Text", "The link may be old or mistyped. Head back home, or write to us and we will point you to the right place."), pic("picture", "Picture", "/images/robot-2.webp", PNG)]),
  ],
};

export const sitePages = [...main, ...servicePages, ...funds, ...legal, shared];
/** The entries below Website Pages in the admin panel. One entry can hold several pages. */
const entry = (slug, more) => { const p = sitePages.find((x) => x.slug === slug); return { slug, name: p.name, icon: p.icon, owner: p.owner, pages: [slug], ...more }; };
const group = (name) => ({ pages: sitePages.filter((p) => p.group === name).map((p) => p.slug) });
export const pageMenu = [
  entry("home"), entry("about"), entry("our-process"), entry("services", { name: "Services Page" }), entry("corporate-solutions"), entry("mutual-funds", { name: "Mutual Funds", icon: "chart", ...group("Mutual funds") }), entry("calculators"), entry("ai-assistant", { name: "AI Assistant Page" }),
  entry("blog", { name: "Blog Page" }), entry("reviews", { name: "Reviews Page" }), entry("faq", { name: "FAQ Page" }), entry("contact"), entry("privacy-policy", { name: "Legal Pages", ...group("Legal pages") }), entry("shared"),
];
/** The pictures that belong to the website. They can be chosen again in the admin panel. */
export const websitePictures = [...new Set(sitePages.flatMap((p) => p.sections.flatMap((s) => picturesOf(s, Object.fromEntries(s.fields.map((f) => [f.key, f.def]))))))];
export const findPage = (slug) => sitePages.find((p) => p.slug === slug);

/** The original values of a section. `s` holds the settings, which some legal texts need. */
export const originals = (part, s) => ({ ...Object.fromEntries(part.fields.map((f) => [f.key, typeof f.def === "function" ? f.def(s) : f.def])), ...(part.hide && { on: true }) });
