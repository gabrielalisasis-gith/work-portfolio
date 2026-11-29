export interface Case {
  slug: string; client: string; sector: string; url: string; featured?: boolean; wide?: boolean;
  tags: string; img: string; w: number; h: number;
  headline: string; summary: string; intro: string; quote: string; alt: string;
  details: [string, string][]; metrics: [string, string][]; stack: string[];
  visit?: boolean;          // false: no 'visit site' link (the build isn't what's live)
}

export const cases: Case[] = [
  {
    slug: 'cordelia-arc',
    intro: "A California supportive-living agency serving adults with intellectual disabilities across Alameda and Contra Costa counties. What began as a marketing site became the software the agency runs on – referrals, hiring, compliance, and billing.",
    quote: "The same referral and intake operations I usually automate inside a CRM – this time built as an actual application.",
    details: [["Sector", "Healthcare · HIPAA-regulated"], ["Stack", "React · TypeScript · Supabase"], ["Scale", "91 migrations · ~50 edge functions"], ["Surface", "40+ routed pages"]],
    alt: "Cordelia ARC homepage showing the headline Compassionate Care for Brighter Futures over a photo of a caregiver with a client", client: 'Cordelia ARC', sector: 'Healthcare · HIPAA-regulated', url: 'cordeliaarc.com', featured: true,
    tags: 'apps', img: 'cordelia-arc-home', w: 1200, h: 750,
    headline: 'Designed and built the platform a care agency runs on',
    summary: 'Public site, staff portal and admin back office for a California supportive-living agency — referrals, hiring, compliance and billing in one React + Supabase platform I designed, built and extended through launch and beyond.',
    metrics: [['4 → 1', 'systems unified'], ['40+', 'pages and portals']],
    stack: ['React', 'TypeScript', 'Supabase', 'E-signature'],
  },
  {
    slug: 'kemp-beauty',
    intro: "A DTC lash brand where I designed and built storefront pages and ran the email side. I built their eleven Klaviyo flows, made sure they actually delivered by tracing a DMARC policy that was bouncing mail, and wrote and designed their Black Friday 2026 campaign.",
    quote: "Building the flows was half the job. Making sure every one of them reached an inbox was the other half.",
    details: [["Sector", "DTC beauty · Shopify"], ["Scope", "Deliverability · theme dev"], ["Fixed", "32 messages across 11 flows"], ["Root cause", "DMARC p=reject, unsigned domain"]],
    alt: "Kemp Beauty homepage hero reading Imagine waking up with perfect lashes over a close-up beauty photograph", client: 'Kemp Beauty', sector: 'DTC beauty · Shopify', url: 'kempbeauty.com',
    tags: 'email shopify', img: 'kemp-beauty-home', w: 1200, h: 750,
    headline: 'Storefront design, new pages and the email flows behind a growing beauty brand',
    summary: 'I designed and built pages across their Shopify store, created the Klaviyo flows that welcome, nurture and win back customers, set up the sending so every one of them landed in the inbox, and ran a seven-day Black Friday campaign.',
    metrics: [['11', 'Klaviyo flows built'], ['32', 'automated emails']],
    stack: ['Klaviyo', 'DNS · DMARC', 'Shopify Liquid'],
  },
  {
    slug: 'kitted',
    intro: "A baseball and softball training-gear brand known for SpinGrip. I redesigned their Shopify storefront around sport-specific shopping, built the Kollective early-access program, then launched their second product, the Kommand Cuff, with a members-first drop page and a five-email launch.",
    quote: "SpinGrip built the throwing arm. The launch had to sell the other one before anyone had seen it.",
    details: [["Sector", "Sports training gear · Shopify"], ["Scope", "Theme redesign · launch · email"], ["Built", "Drop page, Kollective, sport pages"], ["Launch", "Members 48 h before the public"]],
    alt: "KITTED homepage hero with two softball players, the headline The Time Is Now and a Shop Softball button", client: 'KITTED', sector: 'Sports training gear · Shopify', url: 'shop.kittedgear.com',
    tags: 'shopify email', img: 'kitted-home', w: 1200, h: 750,
    headline: 'Redesigned the storefront and launched a new product, members first',
    summary: 'A sport-by-sport Shopify redesign, a Kollective early-access list with its own page and popup, and the Kommand Cuff launch: drop page, 3-pack builder and five launch emails.',
    metrics: [['5', 'launch emails'], ['3', 'sport landing pages'], ['48 h', 'members-only head start']],
    stack: ['Shopify Liquid', 'JavaScript', 'Klaviyo', 'Email design'],
  },
  {
    slug: 'the-healthy-hand', visit: false,
    intro: "An herbal wellness brand founded by Shay Johnson. I redesigned their dated 2021 storefront as a modern multi-page store built on their live catalog, then ran their Black Friday 2026 email campaign alongside the Klaviyo flows I'd set up.",
    quote: "Their best seller drove most of the revenue, so the redesign was built around getting people to it fast.",
    details: [["Sector", "Wellness products · Shopify"], ["Scope", "Store redesign · Klaviyo"], ["Pages", "Home, shop, product, story, FAQ, affiliate"], ["Offer", "30% off orders $120+, no code"]],
    alt: "The Healthy Hand Black Friday email reading It's Black Friday, 30% off every order of $120 or more", client: 'The Healthy Hand', sector: 'Wellness products · Shopify', url: 'thehealthyhand.com',
    tags: 'shopify email', img: 'thh-cover', w: 1200, h: 750,
    headline: 'Redesigned a wellness store and ran its Black Friday',
    summary: 'A full storefront redesign on the live Shopify catalog, plus Klaviyo flows and a Black Friday campaign built around one-click carts that clear the free-shipping threshold.',
    metrics: [['9', 'pages redesigned'], ['6', 'Klaviyo flows'], ['30%', 'Black Friday offer, no code']],
    stack: ['Shopify', 'Klaviyo', 'HTML · CSS · JS', 'Email design'],
  },
  {
    slug: 'sell-ready-ai',
    intro: "An AI-systems consultancy whose Shopify theme had to behave like a full marketing site: two dozen service and resource pages, a searchable podcast archive, and a video-led homepage – all in Liquid.",
    quote: "Shopify gives you a storefront. Everything that makes this feel like a content platform had to be built.",
    details: [["Sector", "B2B consultancy"], ["Stack", "Shopify Liquid · JS · CSS"], ["Scale", "87 sections · 23 templates"], ["Built", "Podcast archive, search, tags"]],
    alt: "Sell Ready AI homepage with the headline Scale Beyond Bottlenecks and a website-input call to action over a blue gradient", client: 'Sell Ready AI', sector: 'B2B consultancy', url: 'sellready.ai',
    tags: 'shopify', img: 'sell-ready-ai-home', w: 1200, h: 750,
    headline: 'Built a full marketing site and podcast platform on Shopify',
    summary: 'Landing pages, a searchable podcast archive and a library of reusable sections, all on Shopify — designed, built and extended as the business grew.',
    metrics: [['23+', 'landing pages'], ['87', 'reusable sections'], ['1', 'searchable podcast archive']],
    stack: ['Shopify Liquid', 'JavaScript', 'Git'],
  },
  {
    slug: 'orange-ashes', wide: true,
    intro: "A digital product shop serving Pampered Chef consultants, built and maintained end to end in GoHighLevel – store, checkout, fulfilment, branded email, and a hand-coded front-end layer on top.",
    quote: "GoHighLevel wasn't designed to be a storefront. Making it behave like one meant overriding it where it pushed back.",
    details: [["Sector", "Digital products · e-commerce"], ["Stack", "GoHighLevel · HTML/CSS/JS"], ["Catalogue", "9 collections · 24 products"], ["Email", "Mailgun-authenticated domain"]],
    alt: "Orange Ashes storefront homepage, a digital product shop styled in clay orange, amber and cream", client: 'Orange Ashes', sector: 'Digital products · e-commerce', url: 'shop.orangeashes.com',
    tags: 'ghl', img: 'orange-ashes-home', w: 1200, h: 649,
    headline: 'Designed and built a digital-product store inside GoHighLevel',
    summary: 'Storefront, checkout, instant delivery and branded emails, all running inside the client’s CRM — with custom front-end work where the platform fell short.',
    metrics: [['24', 'products live'], ['9', 'collections'], ['0', 'manual fulfilment steps']],
    stack: ['GoHighLevel', 'Mailgun', 'HTML · CSS · JS'],
  },
];

export const caseIndex = (slug: string) => cases.findIndex((c) => c.slug === slug);

export interface Role {
  client: string; role: string; dates: string; sector: string; url: string; tags: string;
  img: string; w: number; h: number; alt: string;
  headline: string; summary: string; metrics: [string, string][]; stack: string[];
}

export const roles: Role[] = [
  {
    client: 'LiveHowYouWant', role: 'Operations Support Analyst', dates: 'Mar 2025 – Jun 2026', sector: 'Festivals & travel · USA',
    url: 'livehowyouwant.com', tags: 'ghl', img: 'xp-livehowyouwant', w: 1200, h: 760,
    alt: 'Live How You Want homepage – the CRM and community platform',
    headline: 'Scaled online communities from 900 to 36,000+ members in 8 months',
    summary: 'Ran the GoHighLevel CRM, workflows, forms and automations day to day, maintained Bubble backend workflows and customer data, and kept operations smooth as the community grew.',
    metrics: [['36,000+', 'community members'], ['8 mo', 'from 900 members']],
    stack: ['GoHighLevel', 'Bubble', 'Operations'],
  },
  {
    client: 'Supreme Club Tours', role: 'Marketing Automation Specialist', dates: 'Oct 2024 – Aug 2025', sector: 'Nightlife & events · Las Vegas',
    url: 'supremeclubtours.com', tags: 'ghl', img: 'xp-supreme-club-tours', w: 1200, h: 675,
    alt: 'Supreme Club Tours homepage – Las Vegas nightlife and events booking site',
    headline: 'Automated lead capture and nurturing through growth to 3,000+ customers',
    summary: 'Built GoHighLevel automations for lead capture, nurturing and customer communication, managed CRM operations, and supported partnerships with brands including Insomniac.',
    metrics: [['3,000+', 'customers'], ['5 mo', 'to get there']],
    stack: ['GoHighLevel', 'CRM ops', 'Campaign design'],
  },
  {
    client: 'BSU STEER HUB', role: 'Front-End Developer', dates: 'Apr 2023 – Sep 2023', sector: 'University web app · Philippines',
    url: 'steerhub.batstateu.edu.ph', tags: 'apps', img: 'xp-steer-hub', w: 1200, h: 676,
    alt: 'BSU STEER HUB homepage – the university web application I helped develop',
    headline: 'Built and tested real-time features for a university web application',
    summary: 'Developed and tested real-time features, improved UI functionality and usability, and kept responsive front-end components performing well.',
    metrics: [['Real-time', 'app features'], ['Responsive', 'UI components']],
    stack: ['JavaScript', 'Front-end', 'Analytics'],
  },
];
