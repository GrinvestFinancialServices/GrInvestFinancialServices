// PLACEHOLDER REVIEWS. These people and quotes are not real clients.
// `npm run data -- samples` puts them in the reviews table with the source "sample". On the website they
// carry a "Sample review" tag, never count in the average, and disappear when the owner turns off
// "Show the sample testimonials" or deletes them in the admin panel.
export const sampleReviews = [
  { name: "Rohit Sharma", topic: "Mutual Funds & SIP", text: "Excellent guidance on mutual funds and financial planning. A very professional and trustworthy experience." },
  { name: "Neha Verma", topic: "Retirement Planning", text: "Helped me plan for my retirement and my child’s education. Highly recommended for long-term financial planning." },
  { name: "Suresh Gupta", topic: "Wealth Management", text: "Every option was explained in simple language. I now understand where my savings are and why." },
  { name: "Ananya Mehta", topic: "Mutual Funds & SIP", text: "I started my first SIP with proper guidance. No pressure, just clear answers to all my questions." },
  { name: "Harpreet Singh", topic: "Corporate Solutions", text: "They took time to understand my business before suggesting any cover. Very organised and responsive." },
  { name: "Kavita Joshi", topic: "Health Insurance", text: "Comparing health plans was confusing until GRINVEST walked me through the details step by step." },
  { name: "Arjun Nair", topic: "Financial Planning", text: "My goals are finally written down with a plan for each one. The regular reviews keep me on track." },
  { name: "Pooja Bansal", topic: "Child Future Planning", text: "Planning for my daughter’s education feels manageable now. Friendly, patient and transparent team." },
  { name: "Vikram Chauhan", topic: "Life Insurance", text: "I finally understood how much life cover my family needs. The whole process was smooth and well explained." },
  { name: "Meera Iyer", topic: "Financial Planning", text: "They looked at my complete financial picture, not just one product. The plan is practical and easy to follow." },
  { name: "Imran Qureshi", topic: "Corporate Solutions", text: "Setting up group insurance for our staff was simple. The team handled every query quickly and politely." },
  { name: "Ritu Malhotra", topic: "Mutual Funds & SIP", text: "As a first-time investor I had many doubts. Each one was answered patiently, in Hindi and English." },
  { name: "Deepak Yadav", topic: "Motor Insurance", text: "Policy renewal used to be a headache. Now I get timely reminders and help with all the paperwork." },
  { name: "Sunita Rao", topic: "Retirement Planning", text: "I feel prepared for life after work. The risks were explained as clearly as the benefits." },
].map((r, i) => ({ ...r, rating: 5, picture: `public/images/review-${i + 1}.webp` }));
