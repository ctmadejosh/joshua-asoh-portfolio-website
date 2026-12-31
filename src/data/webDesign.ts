/**
 * Website packages for small businesses (the /web-design page). Each plan is a
 * setup fee, then a monthly fee, with a 12-month minimum. The monthly fee
 * covers hosting, edits and upkeep, so there are no separate care plans.
 */
export type Package = {
  name: string;
  /** One-time setup fee. */
  price: string;
  /** Monthly fee, 12-month minimum. */
  monthly: string;
  timeline?: string;
  bestFor: string;
  features: string[];
  featured?: boolean;
};

export const packages: Package[] = [
  {
    name: "Starter",
    price: "$500",
    monthly: "$100",
    timeline: "1–2 weeks",
    bestFor: "A clean, fast site that tells people who you are and how to reach you.",
    features: [
      "Up to 5 pages, built for phones first",
      "Contact form with spam filtering, sent to your inbox",
      "Domain, secure HTTPS and hosting set up for you",
      "Google Search Console and search basics",
      "1 round of revisions",
    ],
  },
  {
    name: "Business",
    price: "$1,000",
    monthly: "$175",
    timeline: "3–5 weeks",
    bestFor: "Replacing an old site and running the business from it.",
    featured: true,
    features: [
      "Everything in Starter, up to 12 pages",
      "Custom design in your brand",
      "Your old site moved over, with old links redirected",
      "Company email addresses moved and forwarded",
      "Online job application saved to a database",
      "An owner's handbook: accounts, DNS and how-tos",
      "2 rounds of revisions",
    ],
  },
  {
    name: "Operations",
    price: "$1,500",
    monthly: "$250",
    bestFor: "Businesses that want customers to book and send forms from the site.",
    features: [
      "Everything in Business",
      "Online booking",
      "More forms",
      "More pages",
      "Focused on the site itself, with no CRM or receptionist included",
    ],
  },
];

export const addOns: { name: string; price: string }[] = [
  { name: "Extra page", price: "from $150" },
  { name: "Copywriting", price: "about $100 per page" },
  { name: "Company email move", price: "from $300" },
  { name: "Online job application", price: "from $1,000" },
  { name: "Booking or appointment calendar", price: "from $500" },
  { name: "Online payments", price: "from $800" },
  { name: "Blog or news section", price: "from $500" },
  { name: "Spanish version", price: "about 40% of the page cost" },
  { name: "Staff sign-in area", price: "from $1,500" },
  { name: "Electronic signatures", price: "from $1,500" },
  { name: "AI receptionist for calls and common questions", price: "price not set yet" },
];

/** What every plan's monthly fee covers, and the terms behind it. */
export const monthlyCovers =
  "Hosting, backups, security updates, spam checks and small edits. There are no separate care plans to buy.";

export const terms: string[] = [
  "12-month minimum on every plan.",
  "If you cancel before 12 months, there's an early-cancel fee of three months of your plan's monthly fee ($300 on Starter, $525 on Business, $750 on Operations). If fewer than three months are left, you pay only for the months left.",
  "The domain is in your name from day one.",
  "If you cancel, I hand over the site files and point your domain where you want within 30 days.",
];

export const steps: { title: string; body: string }[] = [
  { title: "Talk", body: "A free 30-minute call about your business, your customers and what the site needs to do." },
  { title: "Quote", body: "A written quote and agreement with the scope, setup fee, monthly fee and timeline." },
  { title: "Build", body: "You see a private preview link as it comes together and tell me what to change." },
  { title: "Launch", body: "I move your domain and email, turn the site on, and hand you a plain-English handbook." },
];

export const vnsHighlights: string[] = [
  "Moved off Weebly to Cloudflare, with every old link redirected",
  "Large type and the phone number on every screen, for readers over 60",
  "Contact and job application forms saved to a database and emailed to the office",
  "Staff portal and an admin portal with per-person permissions",
  "New-hire checklists, a hiring pipeline, payroll dates and electronic signatures",
  "Company email moved to Cloudflare, DNSSEC on, and an owner's handbook",
];
