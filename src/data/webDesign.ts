/**
 * Website packages for small businesses (the /web-design page). Prices are
 * "starting at" figures; the exact number goes in each client's quote.
 */
export type Package = {
  name: string;
  price: string;
  timeline: string;
  bestFor: string;
  features: string[];
  featured?: boolean;
};

export const packages: Package[] = [
  {
    name: "Starter",
    price: "$1,500",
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
    price: "$4,000",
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
    price: "$9,000",
    timeline: "6–10 weeks",
    bestFor: "Businesses with staff, hiring and paperwork to manage online.",
    features: [
      "Everything in Business",
      "Staff portal with secure sign-in",
      "Admin portal with roles and permissions",
      "Workflows: new-hire checklists, hiring pipeline, payroll calendar, IT help",
      "Electronic signatures for your forms",
      "A preview link for every change before it goes live",
      "3 rounds of revisions",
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
];

export const carePlans: { name: string; price: string; detail: string }[] = [
  { name: "Basic", price: "$50/mo", detail: "Monitoring, backups, security updates, spam checks and 30 minutes of small edits." },
  { name: "Standard", price: "$150/mo", detail: "Everything in Basic, 2 hours of changes and a monthly report on visits and messages." },
  { name: "Priority", price: "$300/mo", detail: "Same-day fixes, 5 hours of changes, and I act as your IT person." },
];

export const steps: { title: string; body: string }[] = [
  { title: "Talk", body: "A free 30-minute call about your business, your customers and what the site needs to do." },
  { title: "Quote", body: "A written quote with the scope, price and timeline. Work starts with a 50% deposit." },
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
