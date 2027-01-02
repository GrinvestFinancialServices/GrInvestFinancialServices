// Everything that can be changed under Admin > Website Pages, with the original text and pictures.
// A page has sections, a section has fields. The first start copies all of it into the "pages" table, and the website reads it from there.
// {location}, {email}, {phone} and {officer} are replaced with the values from Website Settings.
import { calculators } from "@/lib/calculators";
import { cardArt, pageArt } from "@/lib/art";
import { picturesOf } from "./check";
import { backgrounds, companyRows, logoFolder } from "./companies";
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
/** The companies of a logo strip. */
const logos = (key) => many("list", "Companies", "company", [
  { ...pic("logo", "Logo", undefined, "JPG, PNG or WebP, up to 4 MB. A PNG with a transparent background looks best."), folder: logoFolder }, line("name", "Name below the logo", "", { max: 60 }),
  { key: "back", label: "Background", type: "pick", options: backgrounds, help: "Choose Navy for a white logo." }, { key: "on", label: "Company", type: "switch" },
], companyRows(key), { most: 80, help: "To move a company, type its new place in the small box and press Enter. Only use logos that you are allowed to show." });

const main = [
  {
    slug: "home", name: "Home", view: "/", group: "Main pages", icon: "house",
    sections: [
      seo("GRINVEST | Mutual Funds, SIP, Insurance & Wealth Planning", "Mutual funds, SIP, insurance, retirement and corporate financial planning for individuals, families and organizations."),
      section("layout", "Order of sections", [{
        key: "order", label: "Sections of the home page", type: "order", help: "Move a section up or down, or hide it. The top banner always stays first.",
        def: [["start", "What would you like to do?"], ["about", "About GRINVEST"], ["services", "Services"], ["journey", "Financial planning journey"], ["planning", "Process and mutual funds"], ["houses", "Logos: mutual fund companies"], ["stocks", "Share market"], ["sip", "Scan to start a SIP"], ["works", "How GRINVEST works"], ["calculators", "Calculators"], ["life", "Logos: life insurance companies"], ["corporate", "Corporate"], ["assistant", "AI assistant and privacy"], ["health", "Logos: health insurance companies"], ["guide", "Gaurav Thakur and why GRINVEST"], ["careers", "Join our team"], ["reviews", "Testimonials"], ["google", "Google reviews"], ["stories", "Success stories and client videos"], ["videos", "Videos"], ["news", "News and updates"], ["blog", "Blog"], ["updates", "Newsletter"], ["faq", "FAQ"], ["office", "Office and map"], ["contact", "Get in touch"], ["cta", "Last banner"]].map(([id, name]) => ({ id, name, on: true })),
      }]),
      section("hero", "Top banner", [
        line("kicker", "Small line above", "GRINVEST Financial Services LLP"), head("Build, Protect &\nGrow"), gold("Your Wealth"), line("after", "Heading, last line", "with Expert Guidance", { optional: true }),
        lines("topics", "Topics in one line", ["Mutual Funds", "Wealth Management", "Insurance", "Financial Planning", "Corporate Solutions"], { most: 6 }), line("services", "Second button", "Explore Our Services", { max: 60 }), line("consult", "Third button", "Plan a Consultation", { max: 60 }),
        pic("portrait", "Photo of the person", "/images/gaurav-thakur.webp", PNG), pic("back", "Picture behind the person", "/images/office.webp"), line("name", "Name on the card", "Gaurav Thakur"), line("post", "Position on the card", "Founder & Managing Partner"), line("role", "Role on the card", "Wealth Manager"), line("firm", "Company on the card", "GRINVEST Financial Services LLP"),
        line("badge", "Badge on the picture, big words", "AMFI Registered"), line("badgeText", "Badge on the picture, small words", "Mutual Fund Distributor"),
      ]),
      section("stats", "Number strip", [
        line("clients", "Below the number of clients", "Happy Clients"), line("unit", "After the years of experience", "Years"), line("field", "Below the years of experience", "Experience in Banking, Insurance & Financial Sector"),
        line("amfi", "Third, big words", "AMFI Registered"), line("amfiText", "Third, small words", "Mutual Fund Distributor"), line("calcs", "Below the number of calculators", "Financial Calculators"),
        line("a", "Fifth, big words", "End-to-End"), line("aText", "Fifth, small words", "Financial Solutions"), line("b", "Sixth, big words", "Trust &"), line("bText", "Sixth, small words", "Transparency"),
      ], { help: "The numbers themselves are under Website Settings > Home page. The ARN number appears below the AMFI words when it is filled in under Website Settings > Compliance." }),
      section("start", "What would you like to do?", [
        line("pill", "Label", "Start here"), head("What would you like to"), gold("do today?"), area("text", "Text", "Tap a topic to write to us on WhatsApp. Your message is ready to send."),
        many("items", "WhatsApp buttons", "button", [icon("chart"), line("title", "Text", "", { max: 60 })], [["repeat", "Start Your SIP"], ["armchair", "Plan Your Retirement"], ["graduation", "Plan Your Child’s Future"], ["chart", "Explore Mutual Funds"], ["target", "Get Financial Planning Assistance"], ["heart", "Health Insurance Enquiry"], ["shield", "Life Insurance Enquiry"], ["briefcase", "Corporate Financial Solutions"]], fixed),
        line("health", "First tool", "Financial Health Check"), line("healthText", "First tool, text", "See in two minutes what is on track and what needs attention."), line("plan", "Second tool", "Financial Planning Report"), line("planText", "Second tool, text", "Turn your goals and figures into a branded PDF report."), line("book", "Third tool", "Book a Free Consultation"), line("bookText", "Third tool, text", "Choose a date and time that suits you."),
      ], { help: "The order of the eight buttons must stay the same, because each one opens its own message." }),
      section("about", "About GRINVEST", [
        line("pill", "Label", "About GRINVEST"), head("Your Partner in\nWealth Creation &"), gold("Financial Security"),
        area("text", "Text", "GRINVEST Financial Services LLP is a trusted financial services firm focused on helping individuals, families and organizations achieve their long-term financial goals through disciplined investment, risk protection and holistic financial planning."),
        pic("photo", "Photo", "/images/family.webp"), line("alt", "Photo in words, for blind visitors and Google", "A happy family in their garden"), pic("plant", "Small picture on the right", "/images/plant.webp", PNG),
        many("items", "Small cards", "card", [icon("handshake"), { ...head("", "Text, on two lines") }], [["handshake", "Client-First\nApproach"], ["target", "Goal-Based\nPlanning"], ["chart", "Long-Term\nWealth Creation"], ["filecheck", "Regulatory\nCompliance"], ["shieldcheck", "Ethical &\nTransparent"]], fixed),
      ]),
      section("services", "Services", [line("pill", "Label", "Our Services"), head("Comprehensive Financial Solutions"), area("text", "Text", "A complete range of investment, insurance and wealth management services for individuals, families and organizations."), button("button", "View All Services")], { help: "To add, hide, move or change the cards, open Services in the menu on the left." }),
      section("journey", "Financial planning journey", [
        line("pill", "Label", "Financial Planning Journey"), head("A plan for every"), gold("stage of life"), area("text", "Text", "Goals change as life moves on. Choose a stop to see how we can help you prepare for it."), line("more", "Link on each card", "Explore", { max: 40 }),
        many("items", "Five stops", "stop", [icon("target"), ...point], [["graduation", "Child Education Planning", "Estimate future school and college costs, and start early."], ["armchair", "Retirement Planning", "Work towards a regular income for the years after work."], ["growth", "Wealth Creation", "Build long-term savings with discipline, step by step."], ["shieldcheck", "Family Protection", "Keep your family secure with suitable life and health cover."], ["flag", "Financial Goal Planning", "Give every goal an amount, a date and a monthly saving."]], fixed),
      ], { help: "The order of the five stops must stay the same, because each one opens its own page." }),
      section("houses", "Logos: mutual fund companies", [head("Our Mutual Fund Companies"), area("text", "Text", "For information only. Names and logos belong to their companies. Being listed here does not mean that a company is a partner of GRINVEST."), line("button", "Link", "See all fund houses", { max: 60 }), logos("funds")]),
      section("works", "How GRINVEST works", [
        line("pill", "Label", "Getting Started"), head("How GRINVEST"), gold("works"), area("text", "Text", "From the first call to ongoing support, this is what happens when you become a client."),
        many("steps", "Steps", "step", [icon("phone"), ...point], [["phone", "Get in touch", "Call, send a WhatsApp message or book a free consultation online."], ["help", "Share your needs", "We listen to your goals, income, present investments and insurance."], ["filecheck", "KYC and documents", "We explain which documents are needed and help you with KYC and forms."], ["handshake", "Choose and start", "We explain suitable options with their risks and costs. You approve every step."], ["repeat", "Ongoing support", "We help with service requests, renewals and regular reviews."]], { most: 5, least: 3 }),
      ]),
      section("life", "Logos: life insurance companies", [head("Our Life Insurance Companies"), area("text", "Text", "For information only. Names and logos belong to their companies. Being listed here does not mean that a company is a partner of GRINVEST."), logos("life")]),
      section("health", "Logos: health insurance companies", [head("Our Health Insurance Companies"), area("text", "Text", "For information only. Names and logos belong to their companies. Being listed here does not mean that a company is a partner of GRINVEST."), logos("health")]),
      section("process", "Process circle", [
        line("pill", "Label", "Our Approach"), head("A Simple & Structured\nFinancial Planning Process"), area("text", "Text", "A goal-driven approach to help you build, protect and grow your wealth."), button("button", "Know Our Process"),
        many("steps", "Four steps", "step", [head("", "Text, on two lines")], [["Understand\nYour Goals"], ["Create a\nPersonalized Plan"], ["Implement\n& Monitor"], ["Review\n& Grow"]], fixed),
        many("stages", "Four stages below the circle", "stage", point, [["Financial assessment", "We look at your income, expenses, loans, savings and present cover."], ["Goal setting", "Every goal gets an amount, a date and a priority."], ["Strategy development", "We discuss suitable investments and insurance, with their risks and costs."], ["Periodic portfolio reviews", "We review your plan regularly and after big changes in your life."]], { most: 4 }),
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
        line("pill", "Label", "For Organizations"), head("Corporate Financial Solutions"), area("text", "Text", "Comprehensive financial wellness and protection solutions for organizations and their employees."), button("button", "Explore Corporate Solutions"),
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
        line("pill", "Label", "Meet Your Wealth Manager"), head("About"), gold("Gaurav Thakur"), line("role", "Role", "Wealth Manager, GRINVEST Financial Services LLP"),
        area("text", "Text", "Gaurav helps individuals, families and businesses with investments, insurance and long-term planning. First understand the person, then the goal, and only then the product."), line("years", "Above the years of experience", "Experience"), button("button", "Read More"), pic("photo", "Photo", "/images/gaurav-thakur.webp", PNG),
      ], { help: "The registration, ARN and certification come from About Us > credentials, the years from Website Settings." }),
      section("careers", "Join our team", [line("pill", "Label", "Join Our Team"), head("JOIN GRINVEST –\nBUILD YOUR CAREER,"), gold("BUILD YOUR WEALTH!"), area("text", "Text", "Work with us as an Insurance Advisor, Financial Consultant or Wealth Manager. We train you, support your business and grow with you.")], { help: "The benefits and the three buttons are under Join Our Team." }),
      section("why", "Why choose GRINVEST", [
        head("Why choose"), gold("GRINVEST?"),
        many("items", "Reasons", "reason", [icon("handshake"), ...point], [["handshake", "Advice that starts with you", "We listen first, then talk about products."], ["eye", "Clear about risk and cost", "You hear the downsides too, in plain language."], ["repeat", "Regular reviews", "We check your plan again when life or markets change."], ["lock", "Private by design", "Your details are encrypted and used only to help you."]], { most: 6 }),
        line("expert", "First reason: experience", "Experienced and registered"), line("expertText", "First reason, after the years of experience", "years in banking, insurance and financial services. AMFI registered."),
        line("clients", "Blue strip, after the number of clients", "Happy Clients"), line("strip", "Blue strip, text", "Building Financial Confidence & Long-Term Relationships"),
      ]),
      section("reviews", "Testimonials", [head("Our Happy Clients – Stories of Trust"), area("text", "Text", "Hear from our valued clients about their experience with GRINVEST.", { help: "With three genuine reviews, the average rating is shown here instead." }), button("button", "Write a Review"), area("empty", "Text while there are no reviews", "Are you a GRINVEST client? Be the first to share your experience."), area("popup", "Text in the review popup", "Please do not include phone numbers, policy numbers, investment amounts or other private details.")]),
      section("google", "Google reviews", [head("Google Reviews"), gold("& Ratings"), area("text", "Text while the rating is not connected", "See what clients say about us on Google, or share your own experience there."), button("button", "See Reviews on Google"), area("note", "Small text", "Rating and reviews come from Google and are shown as they were written. Google does not verify reviews, but checks for and removes fake content when it is identified.")], { help: "Hidden until the Google Business Profile link or the Place ID is filled in under Website Settings > Google." }),
      section("stories", "Success stories and client videos", [head("Client"), gold("Success Stories"), area("text", "Text", "Real experiences, shared by our clients with their permission."), button("button", "All Testimonials")], { help: "Hidden until there is one. It shows reviews with a success story, and videos in the categories Client Feedback and Client Success Stories." }),
      section("news", "News and updates", [line("pill", "Label", "News & Updates"), head("Latest Financial"), gold("News & Updates"), area("text", "Text", "Official updates for mutual fund, SIP and market investors, straight from the regulator."), line("more", "Before the official links", "Official sources:", { max: 60 })], { help: "The updates come from SEBI by themselves. Your own articles appear here first when their category contains the word News or Updates, for example Insurance News." }),
      section("blog", "Blog", [head("Latest Insights & Blogs"), area("text", "Text", "Financial knowledge, market insights and planning tips for a better tomorrow."), button("button", "View All Blogs")]),
      section("videos", "Videos", [head("Learn with"), gold("GRINVEST videos"), area("text", "Text", "Short videos about SIPs, mutual funds, insurance and smart money habits."), button("button", "See All Videos")], { help: "Shows the featured videos. Without featured videos, it shows the newest videos of the YouTube channel." }),
      section("updates", "Newsletter", [head("Subscribe to"), gold("GRINVEST Updates"), area("text", "Text", "Financial awareness, SIP and mutual fund education, market insights and GRINVEST news, by email."), area("note", "Small text", "No spam. We use your email address only for these updates, and you can unsubscribe with one click."), pic("picture", "Picture", art("contact"), PNG)], { help: "Visible only when a mailbox is set up on the server." }),
      section("faq", "FAQ", [line("pill", "Label", "FAQ"), head("Questions people"), gold("often ask"), area("text", "Text", "Short and clear answers. If you do not find yours, please ask us."), button("button", "See All Questions"), many("more", "Insurance and planning questions", "question", question, [
        ["How much life insurance cover does a family need?", "It depends on your income, loans, savings and your family’s goals. The cover should let your family repay loans, meet living costs and reach important goals without your income. Our life insurance calculator gives a first estimate, and we can go through it with you."],
        ["What should I check before I buy health insurance?", "Compare the sum insured, waiting periods, room rent limits, co-payment, network hospitals near you and what the policy does not cover. Give your health details completely and truthfully, because missing information can lead to a rejected claim."],
        ["What does financial planning include?", "It brings your income, expenses, loans, emergency fund, insurance, investments and goals together in one plan. Each goal gets an amount, a date and a suitable way to save for it."],
        ["How often should I review my investments and insurance?", "Once a year is a good habit. Also review them after a big change, such as marriage, a child, a new job or a home loan."],
      ], { most: 6 })], { help: "The first five questions come from FAQs. The questions below are added here and on the FAQ page." }),
      section("office", "Office and map", [line("pill", "Label", "Visit Us"), head("Our"), gold("Office"), area("text", "Text", "Please book a time before you visit, so that we are ready for you."), line("button", "First button", "Get Directions", { max: 60 }), line("map", "Button on the map", "Show the Map", { max: 60 })], { help: "Hidden until the office address is filled in under Website Settings > Contact details." }),
      section("contact", "Get in touch", [line("pill", "Label", "Contact Us"), head("Get in"), gold("Touch"), area("text", "Text", "Have a question about investments, insurance or planning? Share a few details and the GRINVEST team will contact you."), area("note", "Small text", "Your details are used only to respond to your enquiry.")]),
      section("cta", "Last banner", [head("Let’s Plan, Invest and"), gold("Grow Together"), area("text", "Text", "Take the next step towards your financial goals with expert guidance from GRINVEST."), line("email", "Email button", "Email Enquiry", { max: 60 }), pic("photo", "Photo", "/images/cta.webp", "A wide picture looks best.")]),
    ],
  },
  {
    slug: "about", name: "About Us", view: "/about", group: "Main pages", icon: "person",
    sections: [
      seo("About GRINVEST & Gaurav Thakur", "Meet GRINVEST Financial Services LLP and Wealth Manager Gaurav Thakur: client-first, goal-based and transparent financial guidance."),
      hero("About Us", "Money decisions,", "made clear", "GRINVEST Financial Services LLP helps individuals, families and organisations to invest with discipline, protect what matters and plan for the long term.", [pic("photo", "Large photo", "/images/hero-family.webp", "A wide picture with the people on the right looks best."), line("alt", "Photo in words", "A happy family in their garden")]),
      section("profile", "Gaurav Thakur: introduction", [
        line("pill", "Label", "My professional introduction"), head("About"), gold("Gaurav Thakur"), line("roles", "Roles in one line", "Wealth Manager | AMFI Registered Mutual Fund Distributor | Financial Services Professional"),
        line("tagline", "Highlighted line", "Building Financial Confidence. Creating Opportunities. Empowering Financial Futures."),
        lines("text", "Paragraphs", ["I am Gaurav Thakur, a Wealth Manager, AMFI Registered Mutual Fund Distributor and financial services professional, committed to helping individuals, families and businesses make informed financial decisions.", "Through GRINVEST Financial Services LLP, my objective is to make financial services more accessible, structured and convenient by bringing together wealth management, mutual fund distribution, insurance solutions and corporate financial services under one professional platform.", "I believe that financial success is not just about earning money; it is about managing it wisely, protecting it against uncertainties and building a financially secure future.", "My approach focuses on understanding people's financial needs, providing access to suitable financial products and solutions, and building long-term professional relationships based on trust and transparency."], { max: 1200, most: 8, long: true }),
        button("button", "See Our Process"), button("profile", "Download Company Profile"), pic("photo", "Photo", "/images/gaurav-thakur.webp", PNG), line("name", "Name below the photo", "Gaurav Thakur"), line("role", "Role below the photo", "Founder, GRINVEST Financial Services LLP"),
      ], { hide: true }),
      section("credentials", "Gaurav Thakur: credentials", [
        line("pill", "Label", "My professional credentials"), head("Registered and"), gold("certified"),
        many("items", "Credentials", "credential", [icon("award"), line("label", "Small words"), line("value", "Big words")], [["person", "Professional Designation", "Wealth Manager"], ["shieldcheck", "Registration Status", "AMFI Registered Mutual Fund Distributor"], ["filecheck", "AMFI ARN Number", "ARN-159547"], ["award", "NISM Certification", "Series V-A – Mutual Fund Distributors Certification"], ["briefcase", "Organization", "GRINVEST Financial Services LLP"]], { most: 6 }),
        area("text", "Text below", "I believe in maintaining professional standards, continuous learning and responsible financial distribution practices."),
      ], { hide: true }),
      section("journey", "Gaurav Thakur: journey", [
        line("pill", "Label", "My professional journey"), head("Driven by a passion for"), gold("financial awareness"),
        lines("text", "Paragraphs", ["My journey in financial services is driven by a passion for financial awareness, relationship building and helping people take meaningful steps towards their financial goals.", "Over time, I have focused on developing a professional financial services ecosystem that connects clients with relevant financial products, insurance solutions and ongoing support.", "My approach is based on understanding individual requirements, identifying suitable solutions and maintaining long-term professional relationships.", "Today, through GRINVEST Financial Services LLP, I aim to create opportunities for individual clients, families, corporate organizations and aspiring financial professionals.", "My vision goes beyond providing financial products. I want to contribute towards building a financially aware community where people understand the importance of investment discipline, financial protection and long-term planning."], { max: 1200, most: 8, long: true }),
      ], { hide: true }),
      section("expertise", "Gaurav Thakur: expertise", [
        line("pill", "Label", "My areas of expertise"), head("How I can"), gold("help you"),
        many("items", "Areas", "area", [icon("chart"), ...point, lines("points", "Points", [], { most: 8 }), line("link", "Link", "", { max: 60 })], [["chart","Wealth Management & Mutual Funds","Helping individuals understand investment opportunities and develop disciplined investment habits.",["Mutual Fund Distribution","Systematic Investment Plans (SIP)","Goal-Based Investment Planning","Mutual Fund Portfolio Review","Investment Awareness and Education","Long-Term Wealth Creation Awareness","Investment Process and Transaction Support"],"Explore Mutual Funds & SIP"],["shieldcheck","Insurance & Financial Protection","Helping individuals, families and businesses understand financial protection and insurance solutions.",["Life Insurance","Health Insurance","Motor Insurance","Family Financial Protection","Risk Management Solutions","Individual and Group Insurance Solutions"],"Explore Our Services"],["briefcase","Corporate Financial Solutions","Supporting corporate organizations with financial services and employee benefit solutions.",["Group Health Insurance","Group Term Life Insurance","Employee Insurance Benefits","Corporate Financial Wellness Programs","Employee Investment Awareness","Corporate Insurance Solutions","Financial Education Initiatives"],"Explore Corporate Solutions"],["network","Business Development & Professional Growth","Creating professional opportunities for individuals who want to build their careers in financial services.",["Insurance Advisor Development","Wealth Manager Career Opportunities","Professional Training and Guidance","Business Support and Mentorship","Sales and Marketing Assistance","Team Building and Network Development","Leadership and Business Growth Opportunities"],"Join Our Team"]], fixed),
      ], { hide: true, help: "The order of the four areas must stay the same, because each link opens the page of its area." }),
      section("philosophy", "Gaurav Thakur: philosophy", [
        line("pill", "Label", "My philosophy"), head("Five principles I"), gold("work by"), area("text", "Text", "I believe every individual deserves access to financial awareness and professional guidance. My working philosophy is built on five principles."),
        many("items", "Principles", "principle", [icon("star"), ...point], [["handshake", "Trust", "Building relationships through transparency, integrity and professional commitment."], ["person", "Understanding", "Listening to clients, understanding their requirements and helping them explore suitable financial solutions."], ["graduation", "Education", "Encouraging informed financial decisions through financial awareness and continuous learning."], ["repeat", "Consistency", "Providing ongoing service and support throughout the client's financial journey."], ["growth", "Growth", "Focusing on long-term relationships, financial discipline and sustainable business development."]], { most: 6 }),
      ], { hide: true }),
      section("connect", "Gaurav Thakur: why connect", [
        line("pill", "Label", "Why connect with me?"), head("A relationship built around"), gold("your needs"), area("text", "Text", "My focus is not limited to providing financial products. I believe in building long-term relationships and creating a supportive financial services experience."),
        line("lead", "Line above the points", "When you connect with me, you can expect:"),
        lines("points", "Points", ["A personalized understanding of your financial requirements.", "Access to multiple financial and insurance solutions.", "Assistance with investment and insurance-related processes.", "Ongoing service and support.", "Financial awareness and educational guidance.", "Professional assistance throughout your financial journey.", "A relationship focused on your changing financial needs."], { most: 10 }),
        area("end", "Text below", "My objective is to make financial services easier to understand, easier to access and more meaningful for every individual and organization we serve."),
      ], { hide: true }),
      section("aims", "Gaurav Thakur: vision and mission", [
        many("items", "Vision and mission", "card", [icon("eye"), line("title", "Title"), lines("text", "Paragraphs", [], { max: 1200, most: 4, long: true })], [["eye", "My Vision", ["To build GRINVEST into a trusted and professionally recognized financial services organization that empowers individuals, families and businesses through financial awareness, protection solutions and wealth creation opportunities.", "I aspire to create a strong financial services ecosystem that brings together clients, corporate organizations and aspiring financial professionals on a common platform for sustainable growth."]], ["target", "My Mission", ["To simplify financial services, encourage responsible financial decisions, expand financial awareness and create professional opportunities for aspiring financial advisors and wealth managers.", "Through GRINVEST, I aim to promote a culture of trust, transparency, education and continuous development."]]], fixed),
      ], { hide: true }),
      section("message", "Gaurav Thakur: message and contact", [
        line("pill", "Label", "A message from Gaurav Thakur"),
        lines("text", "Paragraphs", ["Financial growth is not achieved in a single day. It is built through awareness, discipline, consistency and the right financial decisions.", "I believe every financial journey is unique, and every individual deserves to be understood before making important financial decisions.", "My objective is to make financial services easier to understand, easier to access and more meaningful for every individual and organization we serve.", "At GRINVEST, we believe in growing together by building trust, creating opportunities and supporting financial aspirations.", "Let's build a better and more financially confident future together."], { max: 1200, most: 8, long: true }),
        line("title", "Contact card, heading", "Let's Connect"), line("name", "Contact card, name", "Gaurav Thakur"), lines("facts", "Contact card, lines below the name", ["Wealth Manager", "AMFI Registered Mutual Fund Distributor", "AMFI ARN: 159547", "NISM Series V-A Certified", "GRINVEST Financial Services LLP"], { most: 6 }), line("tagline", "Last line", "Building Trust. Creating Opportunities. Growing Together."),
      ], { hide: true, help: "Phone and email are under Website Settings." }),
      section("values", "What you can expect", [
        line("pill", "Label", "Why choose GRINVEST?"), head("What you can"), gold("expect from us"),
        many("items", "Cards", "card", [pic("picture", "Picture", art("handshake"), PNG), ...point], [[art("handshake"), "Client first", "We begin with your situation and your goals, and not with a product."], [art("target"), "Goal based", "Every investment and policy should have a purpose and a date."], [art("coins"), "Long term", "We prefer steady habits to quick tips."], [art("search"), "Transparent", "We explain costs, risks and commissions in plain language."], [art("document"), "Compliant", "We follow the rules for each product, and we never promise returns."], [art("shield"), "Confidential", "Your personal information stays private and is used only to help you."]]),
      ], { hide: true }),
      section("promise", "Blue banner", [head("Building financial confidence and"), gold("long-term relationships"), area("text", "Text", "We aim to stay in touch, in good markets and in difficult ones.")], { hide: true }),
      enquiry("Say hello to", "GRINVEST"),
      section("note", "Professional disclosure", [line("title", "Bold start", "Professional Disclosure:"), area("text", "Text", "Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully. AMFI ARN-159547. Mutual fund distribution services are offered in accordance with applicable regulatory requirements.")], { help: "This note is needed for compliance." }),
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
      seo("Contact Us: Mutual Funds & Insurance Help", "Contact GRINVEST Financial Services LLP for mutual funds, insurance and financial planning."),
      hero("Contact", "Let’s talk about", "your goals", "Send us a few details, and our team will get in touch with you. No pressure, only a clear conversation.", [button("ask", "Ask the AI Assistant")]),
      section("card", "Blue contact card", [head("Get in"), gold("touch"), pic("picture", "Picture", art("phone"), PNG)], { help: "Email, phone, WhatsApp and address are under Website Settings." }),
      enquiry("Send us", "your enquiry"),
    ],
  },
  {
    slug: "join-our-team", name: "Join Our Team", view: "/join-our-team", group: "Main pages", icon: "handshake",
    sections: [
      seo("Careers: Insurance Advisor & Wealth Manager", "Build your career with GRINVEST as an Insurance Advisor, Financial Consultant or Wealth Manager. Training and support included."),
      hero("Join Our Team", "JOIN GRINVEST – BUILD YOUR CAREER,", "BUILD YOUR WEALTH!", "Become an Insurance Advisor, Financial Consultant or Wealth Manager with GRINVEST. You bring the energy. We bring the training, the tools and the support.", [button("join", "JOIN OUR TEAM"), button("wealth", "BECOME A WEALTH MANAGER"), button("start", "START YOUR CAREER WITH GRINVEST"), pic("picture", "Picture", art("handshake"), PNG)]),
      section("roles", "Roles", [
        line("pill", "Label", "Choose your role"), head("Four ways to"), gold("work with us"), button("button", "Apply for This Role"),
        many("items", "Roles", "role", [icon("shieldcheck"), ...point], [["shieldcheck", "Insurance Advisor", "Help families and businesses choose life, health and motor insurance, and support them when they need it."], ["handshake", "Financial Consultant", "Understand what clients want to achieve and guide them to suitable insurance and investment solutions."], ["chart", "Wealth Manager", "Build long-term relationships and help clients plan with mutual funds, SIPs, insurance and retirement solutions."], ["growth", "Mutual Fund Distributor", "Introduce investors to mutual funds and SIPs and support them, after your own NISM certification and AMFI registration."]], fixed),
      ], { help: "The order of the roles must stay the same, because each button chooses its role in the form." }),
      section("benefits", "Benefits", [
        line("pill", "Label", "Why join us"), head("What you get"), gold("with GRINVEST"),
        many("items", "Benefits", "benefit", [icon("star"), ...point], [
          ["coins", "Attractive Payout Structure", "Clear payouts that reward your effort."], ["growth", "Competitive Commission Opportunities", "Earn across insurance and investment products."], ["handshake", "Complete Business Support", "Help with proposals, paperwork and service."], ["graduation", "Professional Training & Development", "Learn products, compliance and client skills."],
          ["shieldcheck", "Life, Health & Motor Insurance Opportunities", "Offer the cover that families and businesses need."], ["chart", "Mutual Fund Distribution Opportunities", "Help clients invest for their goals."], ["laptop", "Digital Tools & Technology Support", "Calculators and online tools for your client meetings."], ["megaphone", "Sales & Marketing Assistance", "Support to reach and serve new clients."],
          ["users", "Continuous Mentorship & Guidance", "Experienced people to turn to at every stage."], ["award", "Rewards & Recognition", "Your good work is noticed and celebrated."], ["target", "Career Growth & Leadership Opportunities", "Grow into bigger roles as you perform."], ["network", "Opportunity to Build Your Own Team and Network", "Bring people together and lead them."],
        ]),
      ], { help: "The titles are also shown on the home page." }),
      enquiry("Register", "today", "Share a few details. The GRINVEST team will call you to talk about the role, the training and the next steps."),
      section("note", "Note", [area("text", "Text", "Earnings depend on your own work and are not guaranteed. Selling insurance or mutual funds needs the certification and registration that apply to each product, such as those of IRDAI, NISM and AMFI.")]),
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
      seo("Client Testimonials & Success Stories", "Read testimonials and success stories of GRINVEST clients, or share your own experience."),
      hero("Client Testimonials", "Our Happy Clients –", "Stories of Trust", "Testimonials on this page come from clients. We check them for spam and private details, and we do not change their meaning.", [button("button", "Write a Review"), pic("picture", "Picture while there are no reviews", art("reviews"), PNG)]),
      section("list", "Reviews", [area("empty", "Text while there are no reviews", "There are no reviews here yet. Be the first to share your experience.")]),
      section("write", "Write a review", [head("Write a"), gold("review"), area("text", "Text", "Tell others about your experience with GRINVEST. Please do not include phone numbers, policy numbers, investment amounts or other private details."), area("note", "Second text", "To change or remove your review later, please contact us."), pic("picture", "Picture", art("handshake"), PNG)]),
    ],
  },
  {
    slug: "videos", name: "Video Gallery", view: "/videos", group: "Main pages", icon: "laptop",
    sections: [
      seo("Videos: SIP, Mutual Funds & Insurance", "GRINVEST videos about SIPs, mutual funds, insurance and financial awareness, and stories of our clients."),
      hero("Video Gallery", "Watch, learn and", "plan better", "Short videos about mutual funds, SIPs, insurance and everyday money questions.", [button("button", "Visit Our YouTube Channel")]),
      section("latest", "Newest videos", [head("Latest from"), gold("our channel"), area("empty", "Text while there are no videos", "New videos are coming soon."), area("note", "Small text at the end", "Videos are for education only and are not personal investment advice. Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully. The videos play from YouTube.")]),
    ],
  },
  {
    slug: "newsletter", name: "Newsletter", view: "/newsletter", group: "Main pages", icon: "megaphone",
    sections: [
      seo("Subscribe to GRINVEST Updates", "Get financial awareness, SIP and mutual fund education, market insights and GRINVEST news by email."),
      hero("Newsletter", "Subscribe to", "GRINVEST Updates", "Financial awareness, SIP and mutual fund education, market insights and GRINVEST news in your inbox."),
    ],
  },
  {
    slug: "tools", name: "Financial Tools", view: "/tools", group: "Main pages", icon: "sliders",
    sections: [seo("Free Financial Tools: Risk, Goals & Allocation", "Free interactive tools: risk profiler, asset allocation analyzer, goal planning studio and financial dashboard, with PDF reports."), hero("Financial Tools", "Look at your money", "from every side", "Interactive tools that answer one question at a time. Your figures stay in your browser.")],
  },
  {
    slug: "learning-centre", name: "Learning Centre", view: "/learning-centre", group: "Main pages", icon: "graduation",
    sections: [
      seo("Financial Glossary, Mutual Fund Myths & Facts", "Financial words in simple language, myths and facts about mutual funds, and free tools to learn with."),
      hero("Learning Centre", "Understand money", "in simple words", "Learn step by step, look up a word, or check what is a myth and what is a fact."),
      section("steps", "Learn step by step", [head("Learn"), gold("step by step"), many("items", "Steps", "step", [line("title", "Title"), area("text", "Text"), line("button", "Button"), line("link", "Address on this website", "", { help: "For example /calculators/sip" })], [
        ["Know where you stand", "Look at your income, expenses, savings, loans and insurance in one picture.", "Financial Health Check", "/financial-health-check"], ["Learn how a SIP works", "Change the amount and the years, and see what compounding can do.", "SIP Calculator", "/calculators/sip"],
        ["Find out how much risk suits you", "Eight questions about your time, income and comfort with ups and downs.", "Risk Profiler", "/tools/risk-profiler"], ["Plan your goals", "Put a date and a cost on education, a home or retirement.", "Goal Planning Studio", "/tools/goal-studio"],
        ["Read before you invest", "Short articles on mutual funds, insurance, tax and retirement.", "Read Articles", "/blog"], ["Watch and learn", "Videos from GRINVEST about everyday money questions.", "Watch Videos", "/videos"]], { most: 9 })]),
      section("myths", "Myths and facts", [head("Mutual funds:"), gold("myth or fact?"), many("items", "Myths", "myth", [line("title", "The myth"), area("text", "The fact")], [["You need a lot of money to start", "Many schemes accept a SIP of a few hundred rupees a month. The exact minimum depends on the scheme."], ["Mutual funds are only shares", "There are also debt, hybrid, index, gold and liquid schemes. Each has its own level of risk."], ["A SIP guarantees a profit", "A SIP is a way to invest, not a promise. Its value can fall, also below the amount that you have invested."], ["A lower NAV means a cheaper fund", "The NAV alone does not show whether a scheme is good or cheap. What matters is how its investments grow from there."], ["Last year’s best fund will win again", "Past performance may or may not be sustained in future. Look at the risk, the cost and your own goal too."], ["You must stop your SIP when markets fall", "When prices are low, the same amount buys more units. Whether to go on depends on your goal, your time and your income."], ["Mutual funds are only for experts", "Fund managers run the schemes. You still need to understand the risk and choose what suits your goal."], ["You can never take the money out early", "Most open-ended schemes can be sold on any business day. Exit load, tax and a lock-in, as in ELSS, may apply."]])]),
      section("words", "Glossary", [head("Financial"), gold("glossary"), area("text", "Text", "Short explanations of words that you meet when you invest or buy insurance."), lines("list", "Words", ["AMC (Asset Management Company): The company that runs mutual fund schemes. It is also called a fund house.", "AMFI: Association of Mutual Funds in India, the industry body of fund houses. Distributors register with it and get an ARN.", "ARN: AMFI Registration Number of a mutual fund distributor.", "Asset allocation: How your money is divided between equity, debt, gold and other assets.", "AUM (Assets Under Management): The total value of the money that a scheme or a fund house manages.", "Benchmark: An index, such as the Nifty 50, with which the result of a scheme is compared.", "CAGR: The yearly growth rate between a starting value and an end value, as if the growth had been the same every year.", "CAS (Consolidated Account Statement): One statement with your mutual fund holdings across fund houses.", "Compounding: Growth on your money and also on the growth of earlier years.", "Debt fund: A scheme that invests mainly in bonds, government securities and other fixed-income papers.", "Direct plan: A plan bought without a distributor. Its expense ratio is lower than that of the regular plan.", "Diversification: Spreading money over many investments, so that one bad result hurts less.", "ELSS: Equity Linked Savings Scheme, an equity fund with a lock-in of three years.", "Emergency fund: Money for sudden needs, kept where you can reach it quickly. Many people keep about six months of expenses.", "Equity fund: A scheme that invests mainly in shares of companies. Its value can move up and down strongly.", "ETF: Exchange Traded Fund. It usually follows an index and is bought and sold on a stock exchange.", "Exit load: A charge that some schemes take when units are sold within a set period.", "Expense ratio (TER): The yearly cost of running a scheme, as a percentage of its assets. It is already included in the NAV.", "Folio: The account number under which a fund house keeps your units.", "Growth option: Profits stay invested in the scheme, so the NAV reflects them.", "Human Life Value: An estimate of the income that a family would lose without its earner. It helps to choose life cover.", "Hybrid fund: A scheme that invests in a mix of equity and debt, sometimes also in gold.", "IDCW: Income Distribution cum Capital Withdrawal. The scheme may pay out money, and the NAV falls by the amount paid.", "Index fund: A scheme that follows an index and does not try to beat it.", "Inflation: The rise in prices over time. The same amount buys less in later years.", "KYC: Know Your Customer, the identity check that is needed before you can invest.", "Large cap, mid cap, small cap: Groups of companies by market size. Smaller companies usually move more in price.", "Liquid fund: A debt scheme that invests in papers with a very short term.", "Lock-in: The time in which you cannot sell an investment.", "Lumpsum: Investing one amount at one time.", "NAV (Net Asset Value): The value of one unit of a scheme. It is published for every business day.", "NFO: New Fund Offer, the first time that units of a new scheme are sold.", "Nominee: The person who can claim the investment after the death of the investor.", "Portfolio: All your investments together.", "Rebalancing: Bringing your asset allocation back to the plan after markets have changed it.", "Regular plan: A plan bought through a distributor. The expense ratio includes the commission of the distributor.", "Riskometer: The dial that shows the risk level of a scheme, from low to very high.", "RTA: Registrar and Transfer Agent, for example CAMS or KFintech. It keeps the investor records for fund houses.", "SEBI: Securities and Exchange Board of India, the regulator of the securities market.", "SIP: Systematic Investment Plan, a fixed amount that is invested regularly, for example every month.", "STP: Systematic Transfer Plan, regular transfers from one scheme to another of the same fund house.", "Sum assured: The amount that a life insurance policy promises to pay in the insured event.", "SWP: Systematic Withdrawal Plan, regular withdrawals from a scheme.", "Term insurance: Life cover for a fixed number of years. It usually pays only if the insured person dies in this time.", "Volatility: How strongly the value of an investment moves up and down.", "XIRR: The yearly return when money goes in and out on different dates, as with a SIP."], { most: 120, max: 320, help: "One word per line: the word, a colon, and its meaning." })]),
    ],
  },
  {
    slug: "book", name: "Book a Consultation", view: "/book", group: "Main pages", icon: "calendar",
    sections: [
      seo("Book a Free Consultation", "Choose a date and time for a free consultation with GRINVEST about mutual funds, SIP, retirement, insurance or corporate financial planning."),
      hero("Book a Free Consultation", "Choose a time", "that suits you", "Tell us what you would like to discuss and pick a free time. We confirm every appointment personally.", [pic("picture", "Picture", art("calendar"), PNG)]),
      section("steps", "How it works", [head("How it"), gold("works"), lines("items", "Steps", ["Choose the consultation type, the date and the time.", "We check your request and confirm it by phone, WhatsApp or email.", "We talk by phone or online at the agreed time."], { most: 5 }), area("note", "Small text", "Please do not share your PAN, Aadhaar, bank details, passwords or OTP in the form or in the call.")]),
      section("closed", "When bookings are off", [area("text", "Text", "Online booking is not available at the moment. Please send us your details, and we will contact you.")], { help: "Bookings, weekdays and times are under Appointments." }),
    ],
  },
  {
    slug: "financial-health-check", name: "Financial Health Check", view: "/financial-health-check", group: "Main pages", icon: "heart",
    sections: [
      seo("Free Financial Health Check", "Check your savings, investments, insurance, loans and retirement in two minutes, and download an educational summary as a PDF."),
      hero("Financial Health Check", "How healthy are", "your finances?", "Enter a few figures and see which areas are on track and which ones need attention. The figures stay in your browser.", [pic("picture", "Picture", art("shield"), PNG)]),
      section("note", "Note below the tool", [area("text", "Text", "This check is for general education and awareness. It uses common rules of thumb and the figures you enter. It is not personal investment, insurance, tax or legal advice.")], { help: "This note is needed for compliance." }),
    ],
  },
  {
    slug: "financial-plan", name: "Financial Planning Report", view: "/financial-plan", group: "Main pages", icon: "document",
    sections: [
      seo("Personalized Financial Planning Report", "Turn your goals, income and savings into an educational planning report with estimates for goals and retirement, as a branded PDF."),
      hero("Planning Report", "Your goals,", "in one clear report", "Add your figures and goals. We estimate the future costs and the monthly investment, and put everything into a PDF report.", [pic("picture", "Picture", art("planning"), PNG)]),
      section("note", "Note below the tool", [area("text", "Text", "The report separates what you entered, what was calculated and what is general education. Estimates depend on the assumptions and are not a promise of returns. Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.")], { help: "This note is needed for compliance." }),
    ],
  },
  {
    slug: "blog", name: "Blog", view: "/blog", group: "Main pages", icon: "book",
    sections: [
      seo("Blog: Money Made Simple", "Easy guides on mutual funds, SIP, retirement, insurance and family financial planning from GRINVEST."),
      hero("Blog", "Money,", "made simple", "Short guides on investing, insurance and planning, written in everyday language.", [pic("photo", "Picture behind the text", "/images/hero-desk.webp"), line("newest", "Label of the newest article", "Newest article", { max: 40 }), line("featured", "Label of a featured article", "Featured article", { max: 40 })]),
      section("list", "Articles", [head("All"), gold("articles"), area("empty", "Text while there are no articles", "New articles are on their way. Please visit again soon.")], { help: "The articles themselves are under Blog." }),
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
    slug: "service-centre", name: "Service Centre", view: "/service-centre", group: "Mutual funds", icon: "help",
    sections: [
      seo("Mutual Fund Service Centre", "Request help with a new SIP, SIP change, redemption, switch, statements, KYC, nominee or bank details. Every service has its own short form."),
      hero("Service Centre", "Mutual Fund", "Service Centre", "Choose a service, fill in a short form and get a Service Request ID. The GRINVEST team then helps you with the next step.", [pic("picture", "Picture", art("document"), PNG)]),
      section("steps", "How it works", [head("How it"), gold("works"), lines("items", "Steps", ["Choose one or more services.", "Fill in the short form and check what you may need.", "Get your Service Request ID and a PDF for your records.", "We contact you and guide you through the authorised platform."], { most: 6 })]),
      section("resume", "Saved forms", [head("Continue or"), gold("check a request"), area("text", "Text", "Verify your email with a code to open a saved form or to see the status of your earlier requests.")]),
      section("safety", "Safety note", [head("Your safety"), lines("items", "Points", ["We never ask for passwords, PINs or OTPs, not even by phone or WhatsApp.", "PAN, Aadhaar and full account numbers do not belong in these forms.", "You pay and approve every transaction yourself on the platform of the AMC, RTA or an authorised provider.", "Attached documents are stored encrypted and have no public link."], { most: 8 })]),
      section("faq", "Questions", [many("items", "Questions", "question", question, [
        ["Does this form carry out my transaction?", "No. The form is a request for assistance. SIPs, redemptions, switches, mandates and changes to a folio are completed on the platform of the AMC, RTA or an authorised provider, with your own approval."],
        ["Which documents do I need?", "Every form shows a checklist. The final list depends on the AMC, RTA or authorised platform."],
        ["Can I ask for more than one service?", "Yes. Open one form and choose “Add another service to this visit”. Each service keeps its own form and gets its own Service Request ID."],
        ["Can I finish the form later?", "Yes. Verify your email with a code and choose “Save and Continue Later”. We keep the form for 14 days."],
      ])]),
    ],
  },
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
      seo("Compare Mutual Funds: NAV & Past Returns", "Compare the NAV, category and past returns of up to three mutual fund schemes side by side."),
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
      seo(`${calculators.length} Free Financial Calculators`, `SIP, SWP, XIRR, tax, retirement, goal, inflation, EMI, home loan and more: ${calculators.length} free calculators with charts and clear assumptions.`),
      hero("Calculators", "See the numbers", "before you decide", `${calculators.length} free calculators with instant results, charts and clear assumptions. You do not need to sign up.`, [button("button", "Help Me Choose"), pic("picture", "Picture", "/images/calculator.webp", PNG)]),
      section("groups", "Headings of the groups", [line("SIP", "SIP", "SIP calculators"), line("Investment", "Investment", "Investment calculators"), line("Income", "Withdrawal and income", "SWP and income calculators"), line("Funds", "Mutual funds and tax", "Mutual fund and tax calculators"), line("Planning", "Planning", "Financial planning calculators"), line("Loan", "Loans", "Loan calculators"), area("note", "Note at the end", "All results are estimates based on the numbers you enter. They are not advice or a guarantee. Actual returns depend on the market, and lenders and insurers use their own rules.")]),
      section("each", "Text of every calculator", calculators.flatMap((c) => [line(`${c.slug}-blurb`, `${c.name}: short text on the card`, c.blurb), area(`${c.slug}-about`, `${c.name}: text on its page`, c.about, { max: 600 })])),
      section("single", "On every calculator page", [
        line("assume", "First heading", "What this estimate assumes"), area("note", "Note for investments", "This is an estimate for education. It is not advice or a guarantee. Mutual fund investments are subject to market risks."), area("loan", "Note for loans", "This is an estimate and not a loan offer. Your lender decides the rate, the charges and the amount."),
        line("next", "Second heading", "What next?"), area("text", "Text", "Change one number at a time to see what matters most. Our team or the AI assistant can explain the result."), button("ask", "Explain This"), line("related", "Third heading", "Related calculators"), line("all", "Last button", `All ${calculators.length} Calculators`, { max: 60 }),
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
  heading: ["Clear guidance on", title.replace(/\b[A-Z][a-z]+/g, (w) => w.toLowerCase())], seo: [`${title} | Guidance & Support`, `${short.replace(/[.\s]+$/, "")}. Guidance from GRINVEST Financial Services.`],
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
      seo("Financial Services: Investments & Insurance", "Mutual funds, SIP, wealth management, retirement, child planning, life, health and motor insurance and corporate solutions from GRINVEST."),
      hero("Services", "Every part of your", "financial life", "Choose a service to see how it works, what to check and the questions people ask most.", [pic("stand", "Stand below the cards", "/images/hero-stand.webp", PNG)]),
      section("corporate", "Corporate card", [line("title", "Name", "Corporate Financial Solutions"), line("text", "Short text", "Wellness, insurance and protection for organisations"), pic("picture", "Picture", art("corporate"), PNG)], { help: "To add, hide, move or change the other cards, open Services in the menu on the left." }),
      enquiry("Not sure", "where to begin?", "Tell us what is on your mind. We will help you find the right place to start."),
    ],
  },
  ...[...services, portfolio].map(service),
  {
    slug: "corporate-solutions", name: "Corporate Solutions", view: "/corporate-solutions", group: "Services", icon: "briefcase",
    sections: [
      seo("Corporate Financial Solutions & Group Insurance", "Employee financial wellness, group health and term insurance, retirement education and business-owner planning for companies."),
      hero("Corporate Solutions", "Financially secure people build", "stronger workplaces", "From awareness sessions to group insurance, we help organisations take care of their people and protect the business.", [button("button", "Talk to Our Corporate Team"), button("meeting", "Book a Corporate Meeting"), button("present", "Request a Presentation"), button("brochure", "Download Brochure"), pic("photo", "Photo", "/images/corporate.webp"), line("alt", "Photo in words", "Three business people in a meeting")]),
      section("solutions", "What we offer companies", [
        line("pill", "Label", "Our corporate services"), head("Complete solutions for"), gold("your company"), area("text", "Text", "GRINVEST provides financial and insurance solutions directly to companies and their employees."),
        many("items", "Cards", "card", [icon("briefcase"), ...point], [["briefcase", "Corporate Financial Solutions", "One team for your company’s protection, savings and planning needs."], ["heart", "Group Health Insurance", "Medical cover for your employees and, if you wish, their families."], ["shield", "Group Term Life Insurance", "Financial protection for the families of your employees."], ["shieldcheck", "Employee Insurance Benefits", "A benefits package that suits your team and your budget."], ["users", "Employee Financial Wellness Programs", "Practical sessions that help people manage their money."], ["chart", "Mutual Fund & Investment Awareness", "Simple education about SIPs, mutual funds and risk."], ["target", "Financial Planning & Advisory", "Guidance for business owners, leaders and employees."], ["layers", "Corporate Insurance Solutions", "Cover that helps to protect the business from the unexpected."]]),
      ]),
      section("ways", "Ways we support you", [line("pill", "Label", "For organisations"), head("Five ways we can"), gold("support you"), many("items", "Cards", "card", [...point, lines("points", "Points", [], { most: 8 }), pic("picture", "Picture", art("shield"), PNG)], corporate.map(([, t, d, list], i) => [t, d, list, art(["pie", "shield", "piggy", "handshake", "layers"][i])]), { least: 3 })]),
      section("faqs", "Questions", [head("Questions from"), gold("employers"), many("items", "Questions", "question", question, corporateFaqs)], { hide: true }),
      enquiry("Talk to our corporate team.", "Let’s build financially secure workplaces.", "Tell us about your organisation. We will contact you to understand what your team needs."),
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
      line("mutual-funds-sip", "Mutual Funds & SIP", "Mutual Funds & SIP"), line("funds-about", "Mutual Funds: About", "About Mutual Funds & SIP"), line("mutual-funds", "Mutual Funds: Search", "NAV & Scheme Search"), line("compare", "Mutual Funds: Compare", "Compare Funds"), line("amcs", "Mutual Funds: Fund houses", "Fund Houses (AMCs)"), line("market", "Mutual Funds: Market", "Market Information"), line("desk", "Mutual Funds: Service Centre", "Service Centre"),
      line("calculators", "Calculators", "Calculators"), line("tools", "Below Calculators: Financial Tools", "Financial Tools"), line("health", "Below Calculators: Health Check", "Financial Health Check"), line("plan", "Below Calculators: Planning Report", "Planning Report"), line("corporate-solutions", "Corporate", "Corporate"), line("join-our-team", "Join Our Team", "Join Our Team"), line("blog", "Blog", "Blog"), line("glossary", "Below Blog: Learning Centre", "Learning Centre"), line("videos", "Below Blog: Videos", "Video Gallery"), line("reviews", "Below Blog: Testimonials", "Client Testimonials"), line("newsletter", "Below Blog: Newsletter", "Newsletter"), line("faq", "FAQ", "FAQ"), line("contact", "Contact", "Contact"),
    ].map((f) => ({ ...f, max: 40 })), { help: "The names in the top menu. Short names fit best. The names below Services come from your services." }),
    section("notice", "Announcement bar", [line("text", "Announcement", "", { optional: true, max: 160 }), line("button", "Text of the link", "", { optional: true, max: 40 }), { key: "link", label: "Link", type: "url", max: 300, optional: true, def: "", help: "A full link that starts with https://" }], { help: "A gold bar at the top of every page. It is hidden while the announcement is empty." }),
    section("buttons", "Buttons on every page", [line("book", "Consultation", "Book a Free Consultation"), line("whatsapp", "WhatsApp", "WhatsApp Us"), line("call", "Call", "Call Now"), line("sip", "SIP", "Start Your SIP")].map((f) => ({ ...f, max: 40 }))),
    section("sip", "SIP link and QR code", [{ key: "link", label: "Link of the Start Your SIP button", type: "url", max: 300, def: "https://www.assetplus.in/mfd/ARN-159547", help: "A full link that starts with https://" }, pic("qr", "QR code", "/images/sip-qr.svg", "If you change the link, upload the QR code of the new link too, and test it with a phone.")]),
    section("enquiry", "Enquiry form panel", [area("note", "Small text", "Your details are used only to respond to your enquiry."), pic("picture", "Picture", art("chart"), PNG)]),
    section("footer", "Footer", [head("Your Partner for\nMutual Funds, Wealth Management, Insurance and Financial Planning.", "Text below the logo"), line("links", "First column", "Quick Links"), line("solutions", "Second column", "Solutions"), line("contact", "Third column", "Contact Us"), line("social", "Fourth column", "Stay Connected"), line("rights", "Last line", "© 2026 GRINVEST Financial Services LLP. All Rights Reserved.", { help: "The year after © is always the present one." }), line("official", "Before the official links", "Regulators and investor help"), area("insurance", "Insurance note", "Insurance is the subject matter of solicitation. Please read the policy documents carefully before you buy.")], { help: "Contact details and social links are under Website Settings." }),
    section("missing", "Page not found (404)", [head("This page took a"), gold("different path"), area("text", "Text", "The link may be old or mistyped. Head back home, or write to us and we will point you to the right place."), pic("picture", "Picture", "/images/robot-2.webp", PNG)]),
  ],
};

export const sitePages = [...main, ...servicePages, ...funds, ...legal, shared];
/** The entries below Website Pages in the admin panel. One entry can hold several pages. */
const entry = (slug, more) => { const p = sitePages.find((x) => x.slug === slug); return { slug, name: p.name, icon: p.icon, owner: p.owner, pages: [slug], ...more }; };
const group = (name) => ({ pages: sitePages.filter((p) => p.group === name).map((p) => p.slug) });
export const pageMenu = [
  entry("home"), entry("about"), entry("our-process"), entry("services", { name: "Services Page" }), entry("corporate-solutions"), entry("join-our-team"), entry("mutual-funds", { name: "Mutual Funds", icon: "chart", ...group("Mutual funds") }), entry("calculators"), entry("ai-assistant", { name: "AI Assistant Page" }),
  entry("blog", { name: "Blog Page" }), entry("reviews", { name: "Testimonials Page" }), entry("videos"), entry("newsletter"), entry("learning-centre"), entry("tools"), entry("faq", { name: "FAQ Page" }), entry("contact"), entry("book"), entry("financial-health-check"), entry("financial-plan"), entry("privacy-policy", { name: "Legal Pages", ...group("Legal pages") }), entry("shared"),
];
/** Texts and pictures that GRINVEST has replaced. Where they are still saved, the present ones take their place. */
export const oldTexts = {
  shared: { buttons: { book: "Book a Consultation" } },
  book: { seo: { title: "Book a Consultation", desc: "Choose a date and time for a consultation with GRINVEST about mutual funds, SIP, retirement, insurance or corporate financial planning." }, hero: { kicker: "Book a Consultation" } },
  home: { start: { book: "Book a Consultation" }, reviews: { title: "Client Testimonials" }, hero: { person: "/images/man.webp" }, guide: { photo: "/images/man.webp", pill: "Meet Your Guide" }, corporate: { button: "Partner With GRINVEST" }, cta: { email: "Email Us" } },
  "corporate-solutions": { hero: { button: "Partner With GRINVEST" }, enquiry: { title: "Partner with GRINVEST." } },
  reviews: { seo: { title: "Client Reviews", desc: "Read reviews from GRINVEST clients, or share your own experience." }, hero: { kicker: "Reviews", title: "What clients", accent: "say about us", text: "Reviews on this page come from clients. We check them for spam and private details, and we do not change their meaning." } },
  "join-our-team": { roles: { title: "Three ways to" } },
  calculators: {
  seo: { title: "20 Free Financial Calculators", desc: "SIP, lumpsum, SWP, retirement, goal, inflation, EMI, home loan and more: 20 free calculators with charts and clear assumptions." },
  hero: { text: "20 free calculators with instant results, charts and clear assumptions. You do not need to sign up." }, single: { all: "All 20 Calculators" },
  },
};
/** A sentence that was added to the saved Privacy Policy: [old, new]. */
export const policyLines = [
  ["We use service providers for hosting, the database, picture storage, email, spreadsheets and the AI assistant. They process information for us under their own terms.", "We use service providers for hosting, the database, picture storage, email, spreadsheets and the AI assistant. They process information for us under their own terms. Our emails go out through Brevo, an email service from France. It receives the address and the content of each email, and it can record whether an email was opened and which link was clicked."],
  ["Corporate enquiries also include the company name and the number of employees.", "Corporate enquiries also include the company name and the number of employees. Registrations to join our team also include your city and work experience."],
  ["- **AI assistant:** the messages in your conversation.", "- **AI assistant:** the messages in your conversation.\n- **Appointments:** your name, mobile number, email if you give it, the consultation type, date, time and your message.\n- **Calculators, Financial Health Check, planning report and PDF reports:** the figures and the name you enter stay in your browser. We do not receive or store them."],
  ["- **Website statistics:** only if you accept them in the cookie notice.", "- **Website statistics:** daily totals of page views, calculator use, PDF downloads and clicks on the WhatsApp and call buttons. They use no cookies and do not identify you. Google Analytics loads only if you accept it in the cookie notice."],
  ["- Enquiries on this website: until", "- Enquiries and appointments on this website: until"],
  ["- **Calculators, Financial Health Check,", "- **Mutual Fund Service Centre:** your name, mobile number, email if you give it and the details of the service, such as scheme, folio number and amount. For a bank change we ask only for the bank name and the last four digits. If you verify your email, also an unfinished form and the documents you attach.\n- **Calculators, Financial Health Check,"],
  ["Please do not share your PAN, Aadhaar, bank details, card numbers, passwords or OTP through this website.", "Please do not share your PAN, Aadhaar, full bank account numbers, card numbers, passwords or OTP through this website."],
  ["- Reviews: until you ask us to remove them.", "- Service Centre: unfinished forms and their documents for 14 days. Documents of a request until about 30 days after it is closed. Requests until we no longer need them or you ask us to delete them, unless the law requires longer.\n- Reviews: until you ask us to remove them."],
  ["Enquiries are stored in encrypted form, and", "Enquiries, service requests and attached documents are stored in encrypted form, and"],
  ["- **AI assistant:** the messages in your conversation.", "- **Newsletter:** your email address and the topics you choose. We send newsletters only after you confirm the address, and we record whether an email was sent.\n- **AI assistant:** the messages in your conversation."],
  ["- Reviews: until you ask us to remove them.", "- Newsletter: until you unsubscribe. We then delete the address and keep only a coded mark, so that it is not added again by mistake. Addresses that were never confirmed: 7 days.\n- Reviews: until you ask us to remove them."],
  ["TradingView states that its charts do not set cookies.", "TradingView states that its charts do not set cookies.\n\nOur videos play from YouTube. The player loads only after you click on a video. YouTube (Google) then receives your internet address and may store data in your browser, under its own privacy policy."],
  ["under its own privacy policy.\n\nIf you open a partner website", "under its own privacy policy.\n\nA map of our office, where we show one, comes from Google Maps. It loads only after you click on it, and Google then receives your internet address.\n\nIf you open a partner website"],
  ["so that it can remember the conversation. Statistics cookies", "so that it can remember the conversation, and one when you verify your email in the Service Centre. Statistics cookies"],
];
/** Adds sections that are newer than the saved order, each after the section it follows in the original. */
export function completeOrder(saved, def) {
  const list = [...saved];
  def.forEach((d, i) => { if (!list.some((x) => x.id === d.id)) list.splice(list.findIndex((x) => x.id === def[i - 1]?.id) + 1, 0, d); });
  return list;
}

/** The pictures that belong to the website. They can be chosen again in the admin panel. */
export const websitePictures = [...new Set(sitePages.flatMap((p) => p.sections.flatMap((s) => picturesOf(s, Object.fromEntries(s.fields.map((f) => [f.key, f.def]))))))];
export const findPage = (slug) => sitePages.find((p) => p.slug === slug);

/** The original values of a section. `s` holds the settings, which some legal texts need. */
export const originals = (part, s) => ({ ...Object.fromEntries(part.fields.map((f) => [f.key, typeof f.def === "function" ? f.def(s) : f.def])), ...(part.hide && { on: true }) });
