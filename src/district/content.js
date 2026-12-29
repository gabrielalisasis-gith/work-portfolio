import {
  projects,
  slugs,
  categories,
  projectURL,
  categoryURL,
} from "./projects.js";
import { photos } from "./assets.json";
import { emailPage } from "./inbox.js";
var caseStudies = [
  {
    role: "Product design and development",
    context: "California \xB7 Supportive living",
    stack: "React, TypeScript, Supabase, Postgres",
    hook: "A referral used to start on the website and continue on paper. I connected the public site, staff portal and back office so the team could work from the same record.",
    facts: [
      ["4 systems", "combined in one application"],
      ["40+ pages", "across the site and portals"],
      ["91 migrations", "in the production database"],
    ],
    lead: "What happens after a referral?",
    body: "Cordelia ARC supports adults with intellectual disabilities in Alameda and Contra Costa counties. A new referral used to mean copying information into a tracker. New hires faced a similar problem. They had to fill out the same details across a stack of forms, then print, sign and scan them.",
    notes: [
      [
        "One record from the first form",
        "I built the public service pages and the staff tools in the same React application. A family can submit a referral on the website and staff can pick it up directly on the pipeline board. Moving a referral to a new stage can trigger the next task.",
      ],
      [
        "A link for new hires",
        "I moved the onboarding packet into the browser. Applicants verify their phone number with a one-time code, complete the PDF forms and sign electronically. Staff can collect the paperwork without exchanging scans.",
      ],
      [
        "Different access for each role",
        "I set up database permissions for applicants, staff and administrators in Postgres. I also moved integrations into Supabase Edge Functions so the browser never needs third-party credentials.",
      ],
    ],
    end: "The agency now handles referrals, hiring, compliance and billing in one application. A submission goes directly to the team responsible for it, and a new hire can start the paperwork from a single link.",
    cap: "The public service site is also the starting point for a referral. The record continues inside the staff portal.",
  },
  {
    role: "Operations Support Analyst",
    context: "March 2025 \u2013 June 2026",
    stack: "GoHighLevel, Bubble, Zapier",
    hook: "I managed the CRM and the workflows behind a festival travel community as it grew from 900 to more than 36,000 members in eight months.",
    facts: [
      ["900 members", "at the start of the growth period"],
      ["36,000+", "community members eight months later"],
      ["Daily", "CRM and workflow support"],
    ],
    lead: "Behind a festival booking",
    body: "The travel site brought together festival packages, hotel stays and shuttles. A customer could start with a signup form and end up needing different services for the same event. My day-to-day work connected those details to the customer records the operations team used.",
    notes: [
      [
        "Forms and follow-up",
        "I managed forms, contacts and automations in GoHighLevel. That meant looking after both the information a customer submitted and what the CRM did with it afterward.",
      ],
      [
        "The booking backend",
        "I maintained the Bubble workflows behind the site alongside the CRM. When I worked on a customer record, I checked how the booking information moved between the application and the contact the team would use.",
      ],
      [
        "Affiliate requests",
        "One example is the affiliate inbox. I set up a Zapier workflow that checks the subject, extracts details from matching messages and updates the contact in LeadConnector. Unrelated mail takes a separate path.",
      ],
    ],
    end: "My responsibility during that growth period was keeping the forms, CRM records and backend workflows running together. The affiliate workflow below shows one of those handoffs in detail.",
    cap: "The customer-facing site groups hotel stays, festival packages and shuttles. My role focused on the systems behind those bookings.",
    related: 3,
  },
  {
    role: "Shopify development and email design",
    context: "Sports training equipment",
    stack: "Shopify Liquid, JavaScript, Klaviyo",
    hook: "I redesigned KITTED\u2019s shop around three sports and built the members-only release of its second product, the Kommand Cuff.",
    facts: [
      ["3 sports", "baseball, softball and football"],
      ["48 hours", "of early access for members"],
      ["5 emails", "from teaser to last call"],
    ],
    lead: "A new way to shop by sport",
    body: "KITTED sold SpinGrip to baseball, softball and football players from one storefront. The Kommand Cuff introduced a second product for the glove arm. Athletes needed a clear way to find their sport, understand the new equipment and shop the release.",
    notes: [
      [
        "Sport-specific storefronts",
        "I built landing pages, collections and product templates around each sport. I added redirects from the old sport URLs so a visitor following an older link would still reach the right collection.",
      ],
      [
        "The Kollective signup",
        "I built a signup page and popup where members could enter a name, choose a jersey number and opt into SMS. The email sequence introduced the cuff, told the founder\u2019s story, revealed the colors and then opened the store to members.",
      ],
      [
        "The three-cuff builder",
        "On the release page, a customer could choose a single cuff or mix three colors in one pack. The athlete photo changed with the color selection. Choosing three unlocked the free weight pack.",
      ],
    ],
    end: "The Kollective could shop 48 hours before the public release. The final email reminded members when their head start ended and brought them back to the same product page.",
    cap: "The softball homepage gives players a direct route into their sport\u2019s collection.",
    campaign: [
      "KITTED",
      "The three-cuff offer",
      "The first thing a player sees is the offer on a three-pack. The store handles the color choices and the free weight pack.",
      "kitted",
      "launch",
    ],
  },
  {
    role: "Workflow design and implementation",
    context: "LiveHowYouWant \xB7 Affiliate operations",
    stack: "Gmail, Zapier, AI by Zapier, LeadConnector",
    hook: "I built an inbox workflow that checks the subject of a new email before sending affiliate details to the CRM.",
    facts: [
      ["Gmail", "watches for incoming mail"],
      ["2 paths", "separate affiliate mail from other messages"],
      ["LeadConnector", "adds or updates the contact"],
    ],
    lead: "Which emails belong in the CRM?",
    body: "Affiliate notifications share an inbox with unrelated messages. A new email alone does not tell the CRM whether it should touch a customer record. I made that decision explicit at the start of the Zap.",
    notes: [
      [
        "Check the subject first",
        "A new Gmail message starts the workflow. Zapier checks whether the subject contains \u201CAffiliate\u201D and chooses one of two paths.",
      ],
      [
        "Read the matching messages",
        "Only the matching branch calls AI by Zapier. Its job is to read the message and return the affiliate details in a form the next action can use. The subject rule decides which messages qualify.",
      ],
      [
        "Update the contact",
        "The final LeadConnector action adds or updates the contact. The other branch stops before the AI step and the CRM action, leaving unrelated messages alone.",
      ],
    ],
    end: "The subject line is the key dependency in this automation. If a sender changes the wording of its affiliate notification, the first place to check is the branch condition.",
    cap: "The matching branch on the left contains both the analysis and the contact update. The right branch ends without writing to the CRM.",
    related: 1,
  },
  {
    role: "Shopify theme development",
    context: "Business consulting and media",
    stack: "Liquid, JavaScript, CSS, Git",
    hook: "I built a reusable Shopify theme for consulting services, assessments and resources, including a searchable podcast archive.",
    facts: [
      ["87 sections", "available to the theme"],
      ["23 templates", "for service and resource pages"],
      ["Search and tags", "for the podcast archive"],
    ],
    lead: "A consulting site inside Shopify",
    body: "Sell Ready AI needed pages for services, checklists, assessments and a virtual deal room. Podcast listeners also needed to browse a growing back catalogue and read an episode page without navigating a product listing.",
    notes: [
      [
        "Sections the team could reuse",
        "I split the theme into 87 Liquid sections and composed them into 23 templates. This let the same theme support a short service page, a resource library and a much more detailed assessment.",
      ],
      [
        "Finding the right episode",
        "I brought the podcast catalogue into one archive with search and tag filters. I designed each episode as a two-column article with a sidebar, then adjusted the reading order for smaller screens.",
      ],
      [
        "Video and mobile performance",
        "I deferred the homepage video embed until a visitor chose to play it. I also fixed breadcrumbs that ran off the screen, icon rows that stacked incorrectly and list markers that broke onto their own line.",
      ],
    ],
    end: "Visitors can search the full episode catalogue and move straight into an article. The service and resource pages share the same section library, and I tracked theme changes in Git so individual fixes could be reviewed and rolled back.",
    cap: "The homepage introduces the consulting offer. Behind it, the theme supports services, assessments, editorial pages and a podcast library.",
  },
  {
    role: "Marketing Automation Specialist",
    context: "October 2024 \u2013 August 2025",
    stack: "GoHighLevel, Zapier, CRM operations",
    hook: "I built the lead capture and follow-up workflows for a nightlife and events business that reached more than 3,000 customers in five months.",
    facts: [
      ["3,000+", "customers in five months"],
      ["6 routes", "in the booking workflow"],
      ["Las Vegas and Miami", "event and booking destinations"],
    ],
    lead: "From an inquiry to a booked event",
    body: "A visitor asking about an event and someone who has already booked need different follow-up. I looked after the CRM and customer communication behind the tour business, from initial interest through booking.",
    notes: [
      [
        "Capture and nurture",
        "I set up GoHighLevel automations to collect new inquiries and follow up with interested customers. I also managed the contact records the team used for day-to-day communication.",
      ],
      [
        "Bookings by destination",
        "For confirmed bookings, I built a separate Zapier workflow with six paths. The booking details decide which branch runs, so the relevant date and time reach the right CRM action.",
      ],
      [
        "Campaign support",
        "Alongside CRM operations, I worked on campaign design and supported partnerships, including work with Insomniac. That work connected event promotion with lead capture and follow-up.",
      ],
    ],
    end: "The business reached more than 3,000 customers over five months. My work covered the ongoing lead and booking operations during that growth. The booking example shows exactly how I handled the different destinations.",
    cap: "The tour site brings visitors into the Las Vegas and Miami booking experience. I handled the lead and customer workflows behind it.",
    related: 9,
  },
  {
    role: "Email marketing and Shopify development",
    context: "Beauty and direct-to-consumer retail",
    stack: "Klaviyo, Shopify Liquid, DNS, Loox",
    hook: "Klaviyo showed every flow as live, but Gmail was rejecting the messages. I traced the failure, corrected the sender on 32 emails and tested a real signup.",
    facts: [
      ["11 flows", "from welcome to win-back"],
      ["32 emails", "moved to the verified sender"],
      ["7 days", "of Black Friday campaign creative"],
    ],
    lead: "The missing welcome email",
    body: "The clearest sign of the problem came from Gmail. It rejected a test message with a 550 5.7.26 error. The store\u2019s primary domain had a strict DMARC policy, and Klaviyo was sending without a matching DKIM signature.",
    notes: [
      [
        "Trace the sender, then test the signup",
        "I found the verified sending domain and updated all 32 messages, including the variations in a live A/B test. I kept replies pointed at the team inbox. A real signup exposed a second sender setting on the double opt-in email, so I corrected that separately.",
      ],
      [
        "Fix the two-style order",
        "On Shopify, a customer could select a two-pack before choosing both lash styles. I moved the style descriptions above the swatches and made the cart wait for both selections. I also replaced stock testimonials with customer reviews from Loox.",
      ],
      [
        "Build the Black Friday sequence",
        "I planned, wrote and designed a week around the $89 Pink Power Lash Kit. Customers could choose four lash boxes. Early access, credit tiers and the opening countdown led into a weekend offer for The Lash Edit.",
      ],
    ],
    end: "I submitted a fresh signup, confirmed the subscription and checked the message in Gmail. I then matched that delivery against Klaviyo\u2019s reporting. The test covered the full signup path, including the confirmation message.",
    cap: "The storefront explains the lash offer. My work covered the product selections, automated emails and the domain that sent them.",
    campaign: [
      "Kemp Beauty",
      "An email for athletes",
      "The athlete edition opens with a volleyball player and leads with wear during a game. I built this version for a specific audience within the larger lash customer base.",
      "kemp",
      "bfcm",
    ],
  },
  {
    role: "Store development and CRM automation",
    context: "Digital products for Pampered Chef consultants",
    stack: "GoHighLevel, Mailgun, PayPal, HTML, CSS, JavaScript",
    hook: "I built a digital store inside GoHighLevel, from browsing the catalogue and paying through to receiving the purchase by email.",
    facts: [
      ["24 products", "in the store"],
      ["9 collections", "organised for US and Canadian customers"],
      ["Instant delivery", "after a successful purchase"],
    ],
    lead: "Deliver a purchase from the CRM",
    body: "Orange Ashes needed a shop that could take payment and deliver digital products in the same system the team already used for contacts and follow-up. A buyer needed a clear route from the right regional catalogue to the purchased item.",
    notes: [
      [
        "Build the catalogue",
        "I divided the products into nine collections and organised the US and Canadian options. I connected the product pages, cart, checkout and thank-you page inside GoHighLevel.",
      ],
      [
        "Connect payment and fulfilment",
        "I resolved PayPal sandbox issues, fixed checkout and set up delivery after purchase. I configured branded order confirmations and abandoned-cart reminders using a Mailgun-authenticated sending domain.",
      ],
      [
        "Customise the storefront",
        "I wrote the header, footer, shop popup and a separate \u201CHire a VA\u201D page in HTML, CSS and JavaScript. I adjusted the platform\u2019s default styles to carry the same typography and color palette through the shop.",
      ],
    ],
    end: "Once a customer pays, the store delivers the product automatically. The order confirmation and subscriber follow-up use the same CRM, with no manual file handoff.",
    cap: "The store brings regional product collections and a separate service inquiry page into the same GoHighLevel site.",
  },
  {
    role: "Front-End Developer",
    context: "April 2023 \u2013 September 2023",
    stack: "JavaScript, responsive interfaces, analytics",
    hook: "I developed and tested real-time interface features for Batangas State University\u2019s science, technology and research portal.",
    facts: [
      ["BatStateU", "university research portal"],
      ["Front end", "JavaScript components and interactions"],
      ["Responsive UI", "desktop and mobile layouts"],
    ],
    lead: "Keeping a changing interface usable",
    body: "The STEER Hub brings together science, technology, engineering and research information. My part of the university application was the front end, with a focus on how components behave when information changes and when the available screen space changes.",
    notes: [
      [
        "Real-time features",
        "I developed and tested JavaScript features that refresh the information visitors see. I checked the interface during updates as well as when the page first loaded.",
      ],
      [
        "Responsive components",
        "I worked on the way components fit together at different widths. The aim was to keep navigation usable and the content readable as the page moved from a desktop layout to a smaller screen.",
      ],
      [
        "Testing the interaction",
        "I combined front-end development with usability and functionality checks. I paid particular attention to whether an interaction still worked after a component updated or the layout changed.",
      ],
    ],
    end: "My contribution covered the interactive components and their behavior across screen sizes. I worked on the application from April to September 2023 as part of the university project.",
    cap: "The STEER Hub landing page links visitors to research and university resources. My work focused on the interface and its real-time behavior.",
  },
  {
    role: "Booking automation",
    context: "Supreme Club Tours \xB7 Event operations",
    stack: "Modern Events Calendar, Zapier, LeadConnector",
    hook: "I connected incoming event bookings to GoHighLevel using six paths for different tour locations and experiences.",
    facts: [
      ["1 trigger", "a new event booking"],
      ["6 paths", "each with its own booking condition"],
      ["1 CRM", "the destination for each contact update"],
    ],
    lead: "Six routes for one booking form",
    body: "The tour team needed each reservation to reach the CRM with the correct event details. The same booking source covered several Las Vegas and Miami experiences. The event determines what the contact record needs.",
    notes: [
      [
        "Start with the reservation",
        "Modern Events Calendar triggers the Zap when a booking arrives. I used the booking information to choose among six paths, including separate routes for the Miami yacht and sunset experiences.",
      ],
      [
        "Standardise the timing",
        "Each branch has its own conditions. I used the date and time formatter before the delay step so each booking follows the timing configured for its event.",
      ],
      [
        "Sync the contact",
        "The last action in each branch adds or updates a contact in LeadConnector. The team can work from GoHighLevel while the event-specific logic stays in Zapier.",
      ],
    ],
    end: "One booking now enters one workflow. When the team needs to trace a reservation, the event condition, date formatting, delay and contact update are visible together in the relevant branch.",
    cap: "The six columns are the live workflow\u2019s event paths. Each finishes with the same type of contact update.",
    related: 5,
  },
  {
    role: "Shopify redesign and lifecycle email",
    context: "Herbal wellness and retail",
    stack: "Shopify, Klaviyo, Loox, HTML, CSS, JavaScript",
    hook: "I redesigned nine storefront pages and connected the Black Friday emails to prefilled carts that qualified for the offer.",
    facts: [
      ["9 pages", "redesigned around the live catalogue"],
      ["6 flows", "built in Klaviyo"],
      ["3 carts", "ready to shop from the launch email"],
    ],
    lead: "Make the best seller easy to find",
    body: "The original store had duplicate navigation, dead product links and best sellers that appeared sold out. The Soursop & Ginger Detox Tea was difficult to find. I started with the product customers already came to buy and the bundle that paired with it.",
    notes: [
      [
        "Use real catalogue information",
        "I connected the designs to the store\u2019s prices, inventory, Loox reviews and order counts. The homepage led with the tea, and the shop added filters so visitors could narrow down the catalogue.",
      ],
      [
        "Carry the details through the store",
        "I redesigned the home, shop, product, story, FAQ, contact, affiliate, journal and education pages. I brought usage notes and product disclaimers into the relevant pages and added a cart indicator for the shipping threshold.",
      ],
      [
        "Start the cart in the email",
        "I built the Thanksgiving early-access email and the public launch in Klaviyo. The offer was 30% off orders of $120 or more. I assembled three carts with qualifying totals and linked each one from the launch email.",
      ],
    ],
    end: "Shoppers could choose a combination in the email, arrive with the items already in their cart and receive the automatic discount without entering a code.",
    cap: "Two campaign designs show the move from Thanksgiving early access to the public Black Friday offer.",
    campaign: [
      "The Healthy Hand",
      "From the email to a cart",
      "This example shows how I presented a product inside the email. The Black Friday sequence in the inbox shows the separate early-access and launch messages.",
      "hh",
      "bfcm",
    ],
  },
];
const lab = [
  ["Experience Vegas", "Ticketing operations with GoHighLevel and Zapier."],
  [
    "Vision Drive",
    "I used JavaScript, Firebase and Chart.js to build an intelligent transportation project.",
  ],
  [
    "Hybrid Fraud Detection System",
    "My computer science capstone combined machine learning with statistical detection in Python.",
  ],
  [
    "University Public Dashboard",
    "A research portal built with Next.js, React, Node.js and Tailwind.",
  ],
];
const period = "<span>.</span>";
var footer =
    '<footer class="low"><a href="/#district">Explore the district</a><a class="textlink" href="/contact">Get in touch</a></footer>',
  emailAddress = "gabb.alisasis@gmail.com";
function workIndex(i, e) {
  let [t, n, s] = categories[i],
    r = Object.keys(categories)
      .filter((a) => a !== "systems" || i === "systems")
      .map(
        (a) =>
          '<a href="' +
          categoryURL(a) +
          '"' +
          (a === i ? ' aria-current="page"' : "") +
          ">" +
          categories[a][0] +
          "</a>",
      )
      .join(""),
    o = (a) => {
      let [l, c, h, , u, , , d] = projects[a],
        f = i === "email" && d;
      return (
        '<a class="feature" data-slug="' +
        slugs[a] +
        '" href="' +
        projectURL(a) +
        (i === "all" ? "" : "?from=" + i) +
        (f ? "#email" : "") +
        '"><div class="picture' +
        (f ? " mailpic" : "") +
        '" style="--tint:' +
        u +
        '"><img src="' +
        e[f ? d : l] +
        '" alt=""></div><div class="legend"><h2>' +
        c +
        "</h2><p>" +
        (f ? "Klaviyo" : h) +
        '</p></div><p class="snapshot">' +
        caseStudies[a].hook +
        "</p></a>"
      );
    };
  return [
    n,
    "work",
    '<section class="shelf"><div class="heading"><h1>' +
      n +
      period +
      '</h1><img src="' +
      e.map +
      '" alt=""/></div></section><section class="library"><div class="sieve" aria-label="Work categories">' +
      r +
      '</div><div class="features ' +
      (i === "email" ? "mailroom" : "") +
      '">' +
      s.map(o).join("") +
      "</div>" +
      (i === "all"
        ? '<section class="studies"><h2>Lab projects' +
          period +
          "</h2>" +
          lab
            .map(([a, l]) => "<div><h3>" + a + "</h3><p>" + l + "</p></div>")
            .join("") +
          "</section>"
        : "") +
      "</section>" +
      footer,
  ];
}
function casePage(i, e) {
  let [t, n, s, , r, , o, a] = projects[i],
    l = caseStudies[i],
    c = "all";
  (!Object.hasOwn(categories, c) || !categories[c][2].includes(i)) &&
    (c = "all");
  let [h, , u] = categories[c],
    d = u[(u.indexOf(i) + 1) % u.length],
    f = projectURL(d) + (c === "all" ? "" : "?from=" + c),
    x =
      l.related === void 0
        ? ""
        : '<a class="relate" href="' +
          projectURL(l.related) +
          '">Related project \xB7 ' +
          projects[l.related][1] +
          "</a>",
    M =
      '<figure class="full"><img src="' +
      e[t] +
      '" alt="' +
      l.cap +
      '"><figcaption>' +
      l.cap +
      "</figcaption></figure>",
    m = l.facts
      .map(
        ([C, P]) =>
          "<div><strong>" + C + "</strong><span>" + P + "</span></div>",
      )
      .join(""),
    p =
      '<div class="brief"><div class="briefhead"><p class="eyebrow">' +
      l.context +
      "</p><h2>" +
      l.lead +
      "</h2></div><div><p>" +
      l.body +
      '</p><div class="tech"><b>Tools</b><span>' +
      l.stack +
      "</span></div></div></div>",
    S = l.notes
      .map(([C, P]) => "<section><h3>" + C + "</h3><p>" + P + "</p></section>")
      .join(""),
    _ =
      i === 3 ? "What to watch" : i === 8 ? "My contribution" : "What changed",
    b = a
      ? '<section class="campaign" id="email"><div><p class="eyebrow">' +
        l.campaign[0] +
        " \xB7 Email design</p><h2>" +
        l.campaign[1] +
        period +
        "</h2><p>" +
        l.campaign[2] +
        '</p><a class="textlink" href="/work/email-marketing#' +
        l.campaign[3] +
        "/" +
        l.campaign[4] +
        '/1">Explore the campaign</a></div><img alt="' +
        n +
        ' campaign" src="' +
        e[a] +
        '"></section>'
      : "";
  return [
    n,
    "project",
    '<div class="case" style="--tone:' +
      r +
      '"><div class="chapter"><a class="textlink" href="' +
      categoryURL(c) +
      '">' +
      h +
      "</a><span>" +
      l.role +
      '</span></div><section class="caseTitle"><h1' +
      (n.length >= 14 ? ' class="long"' : "") +
      ">" +
      n +
      period +
      "</h1><p>" +
      l.hook +
      '</p></section><div class="evidence">' +
      m +
      "</div></div>" +
      p +
      '<div class="example">' +
      M +
      '</div><div class="narrative"><div class="side"><h2>My work' +
      period +
      "</h2><p>" +
      l.role +
      '</p></div><div class="actionsTaken">' +
      S +
      '</div></div><div class="outcome" style="--tone:' +
      r +
      '"><h2>' +
      _ +
      period +
      "</h2><div><p>" +
      l.end +
      "</p>" +
      x +
      "</div></div>" +
      b +
      '<section class="following"><a href="' +
      f +
      '"><div>Next project<h2>' +
      projects[d][1] +
      period +
      '</h2></div><img alt="" src="' +
      e[projects[d][0]] +
      '"></a></section>' +
      footer,
  ];
}
function about(i) {
  return [
    "About",
    "about",
    '<section class="bio"><canvas class="scenery" aria-hidden="true"></canvas><div class="bioIntro"><div class="homeport"><span class="pin"></span> Batangas, Philippines</div><h1>Gab Alisasis' +
      period +
      '</h1><p>I build websites and the systems behind them, from the first visit to the email that confirms a booking.</p></div><img alt="Gab Alisasis" class="portrait" src="' +
      i[11] +
      '"></section><section class="background"><h2>About me' +
      period +
      '</h2><div><p>I studied computer science at Batangas State University. These days I split my time between building storefronts, connecting tools and running daily operations.</p><p>At <a href="' +
      projectURL(1) +
      '">LiveHowYouWant</a>, I managed the CRM and backend workflows as the community grew from 900 to over 36,000 members. For <a href="' +
      projectURL(0) +
      '">Cordelia ARC</a>, I brought four systems into one care platform.</p><a id="talk" class="solid" href="/contact">Get in touch</a></div></section>' +
      footer,
  ];
}
function contact(i) {
  return [
    "Contact",
    "contact",
    '<section class="seaside"><canvas class="scenery" aria-hidden="true"></canvas><div class="invitation"><h1>Let\u2019s talk' +
      period +
      '</h1><p>Tell me what you\u2019re building or where your team gets stuck.</p><div class="reach"><a class="textlink" href="mailto:' +
      emailAddress +
      '">' +
      emailAddress +
      '</a><a class="textlink" href="https://linkedin.com/in/gab-alisasis" target="_blank" rel="noopener">LinkedIn</a><a class="textlink" href="#contact">Send a message</a></div></div><div class="skiff"><img alt="Mini Gab waving from his banca" src="' +
      i.banca +
      '"></div><div class="harbortime"><span class="pin"></span>Batangas, Philippines <span class="time"></span></div></section>',
  ];
}

export function renderSection(section) {
  if (section === "emails") return emailPage();
  if (section === "about") return about(photos);
  if (section === "contact") return contact(photos);
  const id = slugs.indexOf(section);
  if (id >= 0) return casePage(id, photos);
  if (Object.hasOwn(categories, section)) return workIndex(section, photos);
  throw new Error("Unrecognized portfolio route " + section);
}
export function describe(section) {
  if (section === "about")
    return "Meet Gab Alisasis, a developer and operations specialist based in Batangas, Philippines.";
  if (section === "contact")
    return "Contact Gab about your website, online store, CRM, operations or marketing automation project.";
  if (section === "emails")
    return "Explore Klaviyo automations and campaign designs for Kemp Beauty, Kitted Gear and The Healthy Hand, plus an animated TRIUNE concept.";
  return (
    caseStudies[slugs.indexOf(section)]?.hook ??
    "Selected work by Gab Alisasis in web development, Shopify, operations, email marketing and CRM automation."
  );
}
