var slugs = [
  "cordelia-arc",
  "livehowyouwant",
  "kitted",
  "inbox-routing",
  "sell-ready-ai",
  "supreme-club-tours",
  "kemp-beauty",
  "orange-ashes",
  "bsu-steer-hub",
  "venue-bookings",
  "the-healthy-hand",
];
function projectURL(i) {
  return "/work/" + slugs[i];
}
var categories = {
  all: ["All work", "Selected work", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]],
  web: ["Web & apps", "Web & apps", [0, 4, 7, 8]],
  operations: ["Operations", "Operations", [1, 0, 5, 9]],
  automation: ["Automation", "Automation", [3, 9, 7, 5, 1]],
  shopify: ["Shopify", "Shopify", [2, 6, 4, 10]],
  email: ["Emails", "Email design", [6, 10, 2]],
  systems: ["CRM & automation", "CRM & automation", [1, 3, 5, 9, 7, 0]],
};
const categoryURL = (i) =>
  i === "email"
    ? "/work/email-marketing"
    : "/work" + (i === "all" ? "" : "/" + i);
var projects = [
  [
    0,
    "Cordelia ARC",
    "Custom platform",
    "Web & apps|Operations",
    "#d4e3ce",
    "I combined four systems in a single React and Supabase platform. The public site, staff portal and back office share more than 40 pages covering referrals, hiring, compliance and billing.",
    "cordelia-arc",
  ],
  [
    2,
    "LiveHowYouWant",
    "CRM & operations",
    "Operations|Automation",
    "#ded6f4",
    "I ran GoHighLevel, maintained Bubble workflows and kept customer records up to date while the community grew from 900 to over 36,000 members in eight months.",
  ],
  [
    1,
    "Kitted",
    "Shopify redesign",
    "Shopify|Email",
    "#d6d8d8",
    "I redesigned the store around three sports, created a members-only early access experience and built the Kommand Cuff launch page and three-pack builder.",
    "kitted",
    14,
  ],
  [
    9,
    "Inbox routing",
    "Zapier & AI",
    "Automation",
    "#ffcfad",
    "This workflow monitors an inbox, detects affiliate messages using AI and routes the result into the CRM.",
  ],
  [
    4,
    "Sell Ready AI",
    "Website & podcast archive",
    "Shopify|Web & apps",
    "#c9dff3",
    "I built more than 23 landing pages, 87 reusable Shopify sections and a searchable podcast archive.",
    "sell-ready-ai",
  ],
  [
    7,
    "Supreme Club Tours",
    "Lead automation",
    "Automation|Operations",
    "#efc2c0",
    "I built GoHighLevel workflows for lead capture, follow-up and customer communication as the business grew to more than 3,000 customers in five months.",
  ],
  [
    3,
    "Kemp Beauty",
    "Storefront & lifecycle email",
    "Shopify|Email",
    "#f1d8d0",
    "I designed Shopify pages and built 11 Klaviyo flows with 32 automated emails, covering the customer journey from welcome to win-back.",
    "kemp-beauty",
    12,
  ],
  [
    5,
    "Orange Ashes",
    "GoHighLevel store",
    "Automation|Web & apps",
    "#f7d499",
    "I built a digital store with 24 products across nine collections. Checkout, delivery and branded emails run inside GoHighLevel.",
    "orange-ashes",
  ],
  [
    8,
    "BSU STEER Hub",
    "Front-end development",
    "Web & apps",
    "#e8d8ca",
    "I built and tested real-time features and responsive components for the university\u2019s research application.",
  ],
  [
    10,
    "Venue bookings",
    "Zapier & GoHighLevel",
    "Automation|Operations",
    "#d1dcd9",
    "A new booking follows one of six venue-specific paths to sync the correct contact information to GoHighLevel.",
  ],
  [
    6,
    "The Healthy Hand",
    "Ecommerce & email",
    "Email|Shopify",
    "#ecdfc2",
    "I redesigned nine storefront pages and built six Klaviyo flows. For Black Friday I connected the campaign to one-click carts.",
    "the-healthy-hand",
    13,
  ],
];
export { projects, slugs, categories, projectURL, categoryURL };
export function syncCategory() {
  const key = new URLSearchParams(location.search).get("from");
  const slug = location.pathname.split("/").filter(Boolean).at(-1);
  const current = slugs.indexOf(slug);
  if (!key || key === "all" || !Object.hasOwn(categories, key)) return;
  const [label, , ids] = categories[key];
  if (!ids.includes(current)) return;
  const back = document.querySelector(".chapter a");
  const next = document.querySelector(".following a");
  const id = ids[(ids.indexOf(current) + 1) % ids.length];
  if (!back || !next) return;
  back.href = categoryURL(key);
  back.textContent = label;
  next.href = projectURL(id) + "?from=" + key;
  next.querySelector("h2").textContent = projects[id][1] + ".";
  next.querySelector("img").src = photos[projects[id][0]];
}
import { photos } from "./assets.json";
