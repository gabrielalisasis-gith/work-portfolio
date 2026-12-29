import { getOriginal, mountOriginal } from "./originals.js";
import { mailFiles } from "./assets.json";
var kitted = {
    slug: "hh",
    name: "The Healthy Hand",
    initials: "HH",
    tint: "#8DC63F",
    sender: "THE HEALTHY HAND",
    sectorLine: "Wellness products \xB7 Shopify",
    scope: "Best of each flow",
    flows: [
      {
        slug: "cyber-monday",
        name: "Cyber Monday & last call",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign designs",
        goal: "Five Cyber Monday and last-call designs featuring up to 40% off, product collections and the new copper bottle.",
        emails: [
          {
            subject: "Up to 40% off.",
            preview: "Cyber Monday. Shop before midnight.",
            wait: "0",
            job: "Full-length founder hero and a four-product collection",
            label: "Collection",
            offer: 40,
            img: "cm-collection",
            d: [900, 1914],
            m: [900, 1914],
          },
          {
            subject: "Up to 40% off.",
            preview: "Cyber Monday. Tonight only.",
            wait: "0",
            job: "Founder and product hero with a green sale section",
            label: "Founder",
            offer: 40,
            img: "cm-founder",
            d: [900, 1974],
            m: [900, 1974],
          },
          {
            subject: "11:59 PM. Up to 40% off ends tonight.",
            preview: "Teas, cleanses, capsules and the new copper bottle.",
            wait: "0",
            job: "Deadline-led last call with a product group",
            label: "Last call",
            offer: 40,
            img: "cm-last-call",
            d: [750, 1800],
            m: [750, 1800],
          },
          {
            subject: "Up to 40% off.",
            preview: "Last call. Ends 11:59 PM CT.",
            wait: "0",
            job: "Founder portrait and a nine-product grid",
            label: "Product grid",
            offer: 40,
            img: "cm-last-call-catalog",
            d: [565, 2048],
            m: [565, 2048],
          },
          {
            subject: "Up to 40% off.",
            preview: "Last call. Tonight.",
            wait: "0",
            job: "Orange sale design with a founder hero and product shelves",
            label: "Orange design",
            offer: 40,
            img: "cm-last-call-orange",
            d: [527, 2048],
            m: [527, 2048],
          },
        ],
      },
      {
        slug: "black-friday-editorial",
        name: "Black Friday designs",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign designs",
        goal: "Two additional Black Friday designs: customer early access and the public launch, featuring 30% off orders of $120 or more.",
        emails: [
          {
            subject: "You get first pick.",
            preview: "Your Black Friday head start: 30% off orders $120+.",
            wait: "0",
            job: "Tea-led early access design for returning customers",
            label: "Early access",
            offer: 30,
            img: "bf-early-access",
            d: [785, 2048],
            m: [785, 2048],
          },
          {
            subject: "It\u2019s open.",
            preview:
              "Our Black Friday sale is live. Your Black Friday restock.",
            wait: "0",
            job: "Founder-led public launch with a product restock panel",
            label: "Public launch",
            offer: 30,
            img: "bf-public-launch",
            d: [593, 2048],
            m: [593, 2048],
          },
        ],
      },
      {
        slug: "bfcm",
        name: "Black Friday 2026",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign to the newsletter list",
        goal: "Thanksgiving early access, then a public launch: 30% off orders of $120+, applied automatically, no code.",
        emails: [
          {
            subject: "Happy Thanksgiving. You get first pick.",
            preview:
              "Your Black Friday head start: 30% off orders $120+. No code needed.",
            wait: "0",
            offer: 30,
            job: "Early access for customers on Thanksgiving",
            label: "Thanksgiving",
            img: "bf-1",
            d: [900, 2684],
            m: [780, 2326],
          },
          {
            subject: "It\u2019s Black Friday. Your 30% off starts now.",
            preview:
              "Three easy ways to reach $120. Automatic savings through Monday.",
            wait: "0",
            offer: 30,
            job: "Three one-click carts that each clear the $120 threshold",
            label: "Launch",
            img: "bf-2",
            d: [900, 4197],
            m: [780, 3766],
          },
        ],
      },
      {
        slug: "welcome",
        name: "Welcome series",
        icon: "welcome",
        startLabel: "Signs up",
        trigger: "Joins the email list",
        goal: "Turn a new subscriber into a first order inside 48 hours.",
        emails: [
          {
            subject: "RE: Discount code unlocked! \u{1F48C}",
            preview: "Welcome To The Family",
            wait: "0",
            offer: 10,
            job: "Welcome and a 10% first-order code",
            img: "welcome-1",
            d: [900, 2505],
            m: [780, 2742],
          },
          {
            subject: "We invite you to join our community! \u{1F609}",
            preview: "Let's Stay Connected",
            wait: "1d",
            offer: 10,
            job: "Community: follow, share a photo, win a gift",
            img: "welcome-2",
            d: [900, 2553],
            m: [780, 2822],
          },
          {
            subject: "RE: 10% OFF will expire in just 24 hours! \u{1F4EC}",
            preview: "OPEN Now & SAVE BIG",
            wait: "1d",
            offer: 10,
            job: "Last call, with a live countdown timer",
            img: "welcome-3",
            d: [900, 2280],
            m: [780, 2488],
          },
        ],
      },
      {
        slug: "browse",
        name: "Browse abandonment",
        icon: "browse",
        startLabel: "Views a product",
        trigger: "Viewed a product, no checkout",
        goal: "Bring browsers back to what they were looking at.",
        emails: [
          {
            subject: "Did you see something you liked?",
            preview:
              "We notice you\u2019ve been looking at some of our The Healthy Hand items recently, And we don\u2019t want you to miss out.",
            wait: "30m",
            offer: 10,
            job: "Soft nudge 30 minutes later, 10% off",
            img: "browse-1",
            d: [900, 2358],
            m: [780, 2698],
          },
          {
            subject: "Don\u2019t leave a good thing behind",
            wait: "6h",
            offer: 10,
          },
          { subject: "You Have Great Taste", wait: "1d", offer: 10 },
          {
            subject: "Come back before they sell out!",
            preview:
              "We noticed you liked some of our items. Why not treat yourself to something new? You deserve it.",
            wait: "2d",
            offer: 15,
            job: "The offer steps up to 15%",
            img: "browse-4",
            d: [900, 2300],
            m: [780, 2648],
          },
          {
            subject: "Don\u2019t Miss Out, coupon inside",
            wait: "1d",
            offer: 15,
          },
          {
            subject: "Last reminder on the items you left behind",
            wait: "1d",
            offer: 15,
          },
          { subject: "Having trouble choosing?", wait: "3d", offer: 20 },
          { subject: "You\u2019ve got great taste", wait: "8d", offer: 20 },
          {
            subject: "Are you still thinking about\u2026",
            preview:
              "We noticed that you were browsing around our store, but didn\u2019t order \u{1F614}.",
            wait: "3d",
            offer: 20,
            job: "Final touch: offers help, plus 20% off",
            img: "browse-9",
            d: [900, 2519],
            m: [780, 2886],
          },
        ],
      },
      {
        slug: "site",
        name: "Site abandonment",
        icon: "site",
        startLabel: "Visits the site",
        trigger: "Active on site, then leaves",
        goal: "Catch visitors who left before picking anything.",
        emails: [
          {
            subject: "\u{1F514} Can\u2019t decide?",
            preview:
              "We can help you! Take 15% off using the code below at checkout and enjoy a 15% discount on your next order.",
            wait: "0",
            offer: 15,
            job: "One email, one reason to come back: 15% off",
            img: "site-1",
            d: [900, 2199],
            m: [780, 2494],
          },
        ],
      },
      {
        slug: "checkout",
        name: "Abandoned checkout",
        icon: "cart",
        startLabel: "Starts checkout",
        trigger: "Started checkout, didn\u2019t order",
        goal: "Recover the order that was one click away.",
        emails: [
          {
            subject: "RE: Your Order uA716PWR \u{1F6D2}",
            preview:
              "You didn\u2019t forget about us, did you? We saved all of the great items you\u2019ve added to your cart so when you\u2019re ready to buy, simply complete your purchase.",
            wait: "5m",
            offer: 10,
            job: "Cart reminder 5 minutes after drop-off",
            img: "checkout-1",
            d: [900, 2330],
            m: [780, 2658],
          },
          {
            subject: "It looks like you left something behind\u2026",
            wait: "3h",
            offer: 10,
          },
          { subject: "Get your cart for less, Alex", wait: "19h", offer: 15 },
          {
            subject: "Don\u2019t miss out on 15% off your cart!",
            preview:
              "Thousands of new customers are ordering The Healthy Hand products. Every day - so many, that we can\u2019t keep your items in stock.",
            wait: "1d",
            offer: 15,
            job: "Social proof and scarcity, offer up to 15%",
            img: "checkout-4",
            d: [900, 2573],
            m: [780, 2848],
          },
          {
            subject: "[Action Required]: Missing Shipping Information",
            wait: "3d",
            offer: 20,
          },
          { subject: "How about 20% off your bag?", wait: "1d", offer: 20 },
          {
            subject: "Was there a problem checking out?",
            wait: "2d",
            offer: 20,
          },
          {
            subject: "Still thinking it over, Alex?",
            preview:
              "The founder of the The Healthy Hand here \u2764\uFE0F, I noticed you did not finish checkout nor use the special 20% discount code that we gave you\u2026",
            wait: "8d",
            offer: 20,
            job: "Founder\u2019s note reactivating the cart at 20%",
            img: "checkout-8",
            d: [900, 2465],
            m: [780, 2886],
          },
          {
            subject: "Need help with completing your purchase?",
            wait: "3d",
            offer: 20,
          },
        ],
      },
      {
        slug: "post",
        name: "Post-purchase",
        icon: "bag",
        startLabel: "Places an order",
        trigger: "Placed an order",
        goal: "Turn a first order into a second one.",
        emails: [
          {
            subject: "\u{1F44B} Welcome to the The Healthy Hand Family!",
            preview:
              "Thank you for your purchase from us yesterday. We appreciate your business, and are excited to have you join our community!",
            wait: "1d",
            offer: 10,
            job: "Thank-you, with 10% off the next order",
            img: "post-1",
            d: [900, 2358],
            m: [780, 2728],
          },
          {
            subject: "\u{1F64C} Alex, A token of our appreciation",
            preview:
              "The 10% off coupon code expires today! For the next 24 hours only, use the code below\u2026",
            wait: "1d",
            offer: 10,
            job: "24-hour expiry on the thank-you code",
            img: "post-2",
            d: [900, 2306],
            m: [780, 2588],
          },
          { subject: "LAST CHANCE! Only few hours left!", wait: "1d" },
          {
            subject: "Once is never twice is always",
            preview:
              "We have a very low stock, and our best sellers won\u2019t be around forever. make an order before they\u2019re gone!",
            wait: "3d",
            offer: 15,
            job: "Low-stock urgency, 15% off the next order",
            img: "post-4",
            d: [900, 2373],
            m: [780, 2588],
          },
          {
            subject: "Just for you 15% off your next order",
            wait: "1d",
            offer: 15,
          },
          {
            subject: "LAST CHANCE! Only 12 hours left! \u{1F6A8}",
            wait: "1d",
          },
          { subject: "Gift from us to you, Expires in 3 Days", wait: "3d" },
          {
            subject: "20% coupon code expires at midnight",
            wait: "2d",
            offer: 20,
          },
          {
            subject: "Coupon code reactivated for the next 24h \u{1F514}",
            wait: "8d",
          },
        ],
      },
      {
        slug: "winback",
        name: "Win-back",
        icon: "heart",
        startLabel: "Last order",
        trigger: "30 days after the last order",
        goal: "Re-activate customers who have gone quiet.",
        emails: [
          {
            subject: "10% off. Because we miss you \u2764\uFE0F",
            preview:
              "It\u2019s been a while since you\u2019ve shopped, And a lot has changed since then.",
            wait: "30d",
            offer: 10,
            job: "\u201CWe missed you\u201D, with 10% to come back",
            img: "winback-1",
            d: [900, 2364],
            m: [780, 2680],
          },
          {
            subject: "\u23F3LAST DAY: Get 10% off everything\u2026",
            preview:
              "The 10% off coupon code expires today! For the next 24 hours only, use the code below\u2026",
            wait: "1d",
            offer: 10,
            job: "Last-day reminder on the comeback code",
            img: "winback-2",
            d: [900, 2306],
            m: [780, 2588],
          },
          {
            subject: "Only few hours left to save 10%\u{1F6A8}",
            wait: "1d",
            offer: 10,
          },
          { subject: "You\u2019ll hate to miss this one", wait: "3d" },
          {
            subject: "\u23F3LAST DAY: Get 15% off everything\u2026",
            wait: "1d",
            offer: 15,
          },
          {
            subject: "Only few hours left to save 15%\u{1F6A8}",
            wait: "1d",
            offer: 15,
          },
          { subject: "A good deal is always good news", wait: "3d" },
          {
            subject: "RE: 20% OFF will expire in just 24 hours! \u{1F4EC}",
            wait: "2d",
            offer: 20,
          },
          {
            subject: "Code reactivated for the next 24h \u{1F514}",
            preview:
              "The founder of the The Healthy Hand here \u2764\uFE0F. I noticed you did not use your special 20% off coupon code below till it expires, But I have good news for you.",
            wait: "8d",
            offer: 20,
            job: "Founder\u2019s note reactivating 20% for 24 hours",
            img: "winback-9",
            d: [900, 2363],
            m: [780, 2728],
          },
        ],
      },
    ],
  },
  kemp = {
    slug: "kemp",
    name: "Kemp Beauty",
    initials: "KB",
    tint: "#C696BA",
    sender: "Kemp Beauty",
    sectorLine: "Lashes & beauty \xB7 Shopify",
    scope: "Every live flow",
    flows: [
      {
        slug: "cyber-monday",
        name: "Cyber Monday",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign designs",
        goal: "Two Lash Edit designs pairing buy 2, get 1 free and a free lash tool with the Ultimate Pink Power Lash Kit.",
        emails: [
          {
            subject: "Buy 2 lashes, get 1 free.",
            preview: "Plus a free lash tool. Every style is in.",
            wait: "0",
            job: "Lash detail hero, style picks and the Pink Power kit",
            label: "Lash detail",
            img: "cm-lash-tool",
            d: [449, 2048],
            m: [337, 2048],
          },
          {
            subject: "Buy 2 lashes, get 1 free.",
            preview: "The Non-Stick Lash Tool, as a gift to you.",
            wait: "0",
            job: "Stacked lash boxes, a four-style edit and the Pink Power kit",
            label: "Lash edit",
            img: "cm-lash-edit",
            d: [301, 2048],
            m: [301, 2048],
          },
        ],
      },
      {
        slug: "bfcm",
        name: "Black Friday week",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Daily campaign, Nov 23\u201329",
        goal: "Seven daily emails selling the $89 Ultimate Pink Power Lash Kit: early access, a countdown to the midnight opening, gifting angles, then The Lash Edit to keep the weekend going.",
        emails: [
          {
            subject: "Your four. Your Pink Power.",
            preview: "Pick any four lash boxes. Mix your favorites.",
            wait: "0",
            job: "Early access: build-your-own $89 kit, $178.97 value",
            label: "Nov 23",
            img: "bf-1",
            d: [677, 2845],
            m: [677, 2845],
          },
          {
            subject: "A little something extra.",
            preview:
              "Earn $15 in store credit on orders of $60\u2013$89, or $30 when you spend $90+.",
            wait: "0",
            job: "Store-credit tiers stacked on the kit",
            label: "Nov 24",
            img: "bf-2",
            d: [677, 1802],
            m: [677, 1802],
          },
          {
            subject: "Keep that alarm set.",
            preview: "Black Friday opens Nov 27 at midnight CT.",
            wait: "0",
            job: "Countdown to the midnight opening",
            label: "Nov 25",
            img: "bf-3",
            d: [493, 2048],
            m: [493, 2048],
          },
          {
            subject: "One for her.",
            preview: "Black Friday opens tonight at midnight CT.",
            wait: "0",
            job: "Gifting angle, opening tonight",
            label: "Nov 26",
            img: "bf-4",
            d: [677, 2783],
            m: [677, 2783],
          },
          {
            subject: "It\u2019s open.",
            preview: "First 10 orders from midnight CT: refunded up to $150.",
            wait: "0",
            job: "Doors open, with a first-10-orders hook",
            label: "Nov 27",
            img: "bf-5",
            d: [677, 2081],
            m: [677, 2081],
          },
          {
            subject: "This one\u2019s for me.",
            preview: "Black Friday keeps going.",
            wait: "0",
            job: "The Lash Edit: buy 2, get 1 free + a lash tool",
            label: "Nov 28",
            img: "bf-6",
            d: [461, 2048],
            m: [461, 2048],
          },
          {
            subject: "One for her. One for you.",
            preview: "Her lash favorites. Yours, too. Each kit is $89.",
            wait: "0",
            job: "Buy one to gift, one to keep",
            label: "Nov 29",
            img: "bf-7",
            d: [677, 1965],
            m: [677, 1965],
          },
        ],
      },
      {
        slug: "halloween",
        name: "Halloween sale",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign to the list",
        goal: "A three-email Halloween sale: 20% off sitewide, closing at midnight.",
        emails: [
          {
            subject: "All treats. 20% off.",
            preview:
              "Your Halloween look deserves a little extra glam. Get 20% off everything you need to make it happen.",
            wait: "0",
            offer: 20,
            job: "Launch: 20% off sitewide",
            label: "Launch",
            img: "halloween-1",
            d: [900, 2921],
            m: [780, 4616],
          },
          {
            subject: "Scary good glam. 20% less.",
            preview:
              "Go sweet, spooky or full drama. Pick your lashes, add your color and save 20% on every finishing touch.",
            wait: "0",
            offer: 20,
            job: "Product picks, each marked 20% off",
            label: "Mid-sale",
            img: "halloween-2",
            d: [900, 3446],
            m: [780, 3852],
          },
          {
            subject: "20% off disappears at midnight",
            preview:
              "One last treat before the sale vanishes. Get 20% off sitewide before midnight.",
            wait: "0",
            offer: 20,
            job: "Final hours, before midnight",
            label: "Last day",
            img: "halloween-3",
            d: [900, 3398],
            m: [780, 3514],
          },
        ],
      },
      {
        slug: "welcome",
        name: "Welcome series",
        icon: "welcome",
        startLabel: "Signs up",
        trigger: "Joins the email list",
        goal: "Introduce the brand, teach the product and convert with a unique 10% code.",
        emails: [
          {
            subject: "Welcome to Kemp Beauty - here's 10% off",
            preview: "Performance lashes that stay on and 10% off is waiting",
            wait: "0",
            offer: 10,
            job: "Welcome, with a unique 10% code",
            img: "welcome-1",
            d: [900, 3416],
            m: [780, 3914],
          },
          {
            subject: "Made for women in motion",
            preview: "The story behind Kemp Beauty and founder Dana Kemp",
            wait: "1d",
            offer: 10,
            job: "Brand story: who the lashes are for",
            img: "welcome-2",
            d: [900, 2853],
            m: [780, 3610],
          },
          {
            subject: "Perfect lashes in under 5 minutes",
            preview: "No glue, no mess - see how easy Caris Clusters are",
            wait: "1d",
            offer: 10,
            job: "How it works, in four photo steps",
            img: "welcome-3",
            d: [900, 3494],
            m: [780, 5626],
          },
          {
            subject: "Tried, tested, and trusted by our community",
            preview: "Real reviews from the Kemp Beauty community",
            wait: "2d",
            offer: 10,
            job: "Social proof: verified reviews",
            img: "welcome-4",
            d: [900, 5096],
            m: [780, 6098],
          },
          {
            subject: "Why you'll love your new lashes",
            preview: "Lightweight, reusable, up to 24-hour hold",
            wait: "2d",
            job: "Benefits, plus Dana\u2019s favorites",
            img: "welcome-5",
            d: [900, 3207],
            m: [780, 3830],
          },
          {
            subject: "Last chance - your 10% off expires soon",
            preview: "Your 10% off expires soon - don't miss it",
            wait: "2d",
            offer: 10,
            job: "Last call on the welcome code",
            img: "welcome-6",
            d: [900, 2937],
            m: [780, 3618],
          },
          {
            subject: "A note from our founder, Dana",
            preview: "Why Kemp Beauty exists - and a thank you",
            wait: "1d",
            job: "A personal note from the founder",
            img: "welcome-7",
            d: [900, 2286],
            m: [780, 4018],
          },
        ],
      },
      {
        slug: "browse",
        name: "Browse abandonment",
        icon: "browse",
        startLabel: "Views a product",
        trigger: "Viewed a product, no checkout",
        goal: "Bring browsers back with favorites and reviews before any discount.",
        emails: [
          {
            subject: "Caught your eye?",
            preview: "Community favorites worth a second look",
            wait: "4h",
            job: "Community favorites worth a second look",
            img: "browse-1",
            d: [900, 1818],
            m: [780, 2424],
          },
          {
            subject: "Trusted by women in motion",
            preview: "Real reviews and bestsellers inside",
            wait: "20h",
            job: "Reviews and bestsellers",
            img: "browse-2",
            d: [900, 2121],
            m: [780, 3048],
          },
          {
            subject: "A little something for you: 10% off",
            preview: "Take another look - 10% off inside",
            wait: "2d",
            offer: 10,
            job: "The first offer, two days in",
            img: "browse-3",
            d: [900, 1350],
            m: [780, 1800],
          },
        ],
      },
      {
        slug: "cart",
        name: "Abandoned cart",
        icon: "cart",
        startLabel: "Adds to cart",
        trigger: "Added to cart, didn\u2019t order",
        goal: "Show the exact item left behind, and hold the discount until day two.",
        emails: [
          {
            subject: "You left something beautiful behind",
            preview:
              "Good news \u2014 your cart is saved. Your Kemp Beauty picks are lightweight, reusable, and ready when you are.",
            wait: "1h",
            job: "Cart reminder an hour later, item shown",
            img: "cart-1",
            d: [900, 2e3],
            m: [780, 3912],
          },
          {
            subject: "Your picks are waiting",
            preview:
              "Beautiful choices! Here\u2019s what our community says about their Kemp Beauty favorites:",
            wait: "11h",
            job: "Reviews next to the cart item",
            img: "cart-2",
            d: [900, 2027],
            m: [780, 2560],
          },
          {
            subject: "Don't forget your cart",
            preview:
              "A quick reminder of why you picked us: lightweight, reusable lashes with up to 24-hour hold \u2014 no glue, no mess, applied in under 5 minutes.",
            wait: "12h",
            job: "Reasons to buy, then the cart",
            img: "cart-3",
            d: [900, 2231],
            m: [780, 2666],
          },
          {
            subject: "Here's 10% off to help you decide",
            preview:
              "We saved your cart \u2014 and to make it easier, here\u2019s 10% off your order.",
            wait: "1d",
            offer: 10,
            job: "10% off, only on day two",
            img: "cart-4",
            d: [900, 2444],
            m: [780, 3320],
          },
          {
            subject: "Last call for your cart",
            preview:
              "Your cart \u2014 and your 10% off code \u2014 expire soon. This is our final reminder before we let your picks go.",
            wait: "1d",
            offer: 10,
            job: "Final reminder before the cart expires",
            img: "cart-5",
            d: [900, 2465],
            m: [780, 2820],
          },
        ],
      },
      {
        slug: "checkout",
        name: "Abandoned checkout",
        icon: "cart",
        startLabel: "Starts checkout",
        trigger: "Started checkout, didn\u2019t order",
        goal: "Recover the order that was one step from done.",
        emails: [
          {
            subject: "You're almost there",
            preview: "Your order is saved - finish in seconds",
            wait: "1h",
            job: "Checkout saved, finish in seconds",
            img: "checkout-1",
            d: [900, 1847],
            m: [780, 2116],
          },
          {
            subject: "Can we help with anything?",
            preview: "Quick answers before you check out",
            wait: "23h",
            job: "Answers the questions that stall a checkout",
            img: "checkout-2",
            d: [900, 2099],
            m: [780, 2308],
          },
          {
            subject: "10% off - on us",
            preview: "Finish your order with 10% off",
            wait: "1d",
            offer: 10,
            job: "10% off to finish the order",
            img: "checkout-3",
            d: [900, 1613],
            m: [780, 1800],
          },
        ],
      },
      {
        slug: "post",
        name: "Post-purchase",
        icon: "bag",
        startLabel: "First order",
        trigger: "Places a first order",
        goal: "Set expectations and teach the product so the first wear goes well.",
        emails: [
          {
            subject: "Thank You for Your Kemp Beauty Order",
            preview:
              "Your shipping confirmation is next, then a few quick tips for your lashes.",
            wait: "0",
            job: "Thank-you, and what happens next",
            img: "post-1",
            d: [900, 5432],
            m: [780, 6116],
          },
          {
            subject: "How to Apply Your Kemp Beauty Lashes",
            preview: "Three moves, no glue, and they stay on for days.",
            wait: "2d",
            job: "How to apply: curl, place, press",
            img: "post-2",
            d: [900, 3932],
            m: [780, 4904],
          },
          {
            subject: "Caring for Your Lashes + What to Expect",
            preview:
              "Keep them dry, remove them gently, and know when to start fresh.",
            wait: "5d",
            job: "Care guide: wear, remove, repeat",
            img: "post-3",
            d: [900, 4889],
            m: [780, 6170],
          },
        ],
      },
      {
        slug: "shipped",
        name: "Order shipped",
        icon: "bag",
        startLabel: "Order ships",
        trigger: "Order fulfilled",
        goal: "Confirm the order is moving, with tracking.",
        emails: [
          {
            subject: "On The Way",
            preview: "Your order is on the way",
            wait: "0",
            job: "Shipping confirmation with tracking",
            img: "shipped-1",
            d: [900, 2303],
            m: [780, 3420],
          },
        ],
      },
      {
        slug: "delivery",
        name: "Out for delivery",
        icon: "bag",
        startLabel: "Out for delivery",
        trigger: "Out for delivery",
        goal: "Build excitement the day the order lands.",
        emails: [
          {
            subject: "Clear a spot on the vanity",
            preview:
              "Your Kemp Beauty order is out for delivery and should land today.",
            wait: "0",
            job: "Arriving today, with what\u2019s inside",
            img: "delivery-1",
            d: [900, 1812],
            m: [780, 2152],
          },
        ],
      },
      {
        slug: "review",
        name: "Review request",
        icon: "heart",
        startLabel: "Delivered",
        trigger: "Order delivered",
        goal: "Ask for a review once they\u2019ve had time to wear them.",
        emails: [
          {
            subject: "How Are You Loving Your Lashes?",
            preview:
              "It's been about two weeks since your Kemp Beauty order arrived, so you've had time to really put your Kemp Beauty picks to the test.",
            wait: "14d",
            job: "Review ask, two weeks after delivery",
            img: "review-1",
            d: [900, 2267],
            m: [780, 2446],
          },
        ],
      },
      {
        slug: "repeat",
        name: "Repeat buyer",
        icon: "heart",
        startLabel: "Second order",
        trigger: "Places a second order",
        goal: "Thank returning customers and grow the basket.",
        emails: [
          {
            subject: "Welcome back",
            preview: "Thank you for the second order",
            wait: "2d",
            job: "Thank-you for coming back",
            img: "repeat-1",
            d: [900, 1350],
            m: [780, 1800],
          },
          {
            subject: "Build your routine",
            preview: "The tools that make it easier",
            wait: "7d",
            job: "Cross-sell the tools that pair with lashes",
            img: "repeat-2",
            d: [900, 1350],
            m: [780, 1800],
          },
        ],
      },
      {
        slug: "reorder",
        name: "Replenishment",
        icon: "bag",
        startLabel: "Last order",
        trigger: "Order placed, no reorder yet",
        goal: "Time the restock reminder to when a box runs out.",
        emails: [
          {
            subject: "Running Low? Time to Restock",
            preview:
              "It's been about a month since your last Kemp Beauty order - most of our customers are ready to restock right around now.",
            wait: "20d",
            job: "Restock reminder with their last picks",
            img: "reorder-1",
            d: [900, 2609],
            m: [780, 2846],
          },
          {
            subject: "Don't Forget Your Kemp Beauty Refill",
            preview:
              "Your go-to Caris Clusters are just a click away. Don't let a busy week turn into an empty lash case.",
            wait: "15d",
            job: "Second restock nudge",
            img: "reorder-2",
            d: [900, 1976],
            m: [780, 2834],
          },
          {
            subject: "10% Off Your Next Order",
            preview:
              "Because you're part of the Kemp Beauty community, here's 10% off to make restocking even easier.",
            wait: "15d",
            offer: 10,
            job: "10% off the reorder",
            img: "reorder-3",
            d: [900, 1814],
            m: [780, 2260],
          },
        ],
      },
      {
        slug: "winback",
        name: "Win-back",
        icon: "heart",
        startLabel: "Goes quiet",
        trigger: "Enters the lapsed-customer segment",
        goal: "Bring lapsed customers back, and ask why if they don\u2019t.",
        emails: [
          {
            subject: "We Miss You at Kemp Beauty",
            preview: "It's been a while. Come see what's new at Kemp Beauty.",
            wait: "0",
            job: "\u201CWe miss you\u201D, and what\u2019s new",
            img: "winback-1",
            d: [900, 3944],
            m: [780, 4424],
          },
          {
            subject: "Here's 10% Off to Welcome You Back",
            preview: "Here's 10% off your next order, on us.",
            wait: "2d",
            offer: 10,
            job: "10% off to come back",
            img: "winback-2",
            d: [900, 2963],
            m: [780, 3330],
          },
          {
            subject: "Last Chance: Your 10% Off Expires Soon",
            preview: "Your 10% off is still waiting.",
            wait: "3d",
            offer: 10,
            job: "Last chance, plus a request for feedback",
            img: "winback-3",
            d: [900, 1938],
            m: [780, 2472],
          },
        ],
      },
    ],
  },
  healthyHand = {
    slug: "kitted",
    name: "KITTED",
    initials: "K",
    tint: "#B3262F",
    sender: "KITTED",
    sectorLine: "Baseball & softball training gear \xB7 Shopify",
    scope: "Launch & sale campaigns",
    flows: [
      {
        slug: "december",
        name: "December \xB7 Holiday & preseason",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign designs",
        goal: "The series starts with a Christmas shipping deadline, then shifts to training over the break. The last two emails pair SpinGrip for the throwing arm with the Kommand Cuff for the glove hand.",
        emails: [
          {
            subject: "Baseball + softball: the season setup",
            wait: "0",
            label: "Dec 27",
            img: "season-setup",
            job: "A side-by-side look at the two training tools for the new season.",
          },
          {
            subject: "Opening day is closer than it looks",
            wait: "0",
            label: "Dec 24",
            img: "opening-day",
            job: "A preview of the December 26 release, with options by sport.",
          },
          {
            subject: "Season's over. The work isn't.",
            wait: "0",
            label: "Dec 23",
            img: "train-over-break",
            job: "Players and coaches share what changed after a day, a week and a few weeks of practice.",
          },
          {
            subject: "Last call for Christmas.",
            wait: "0",
            label: "Dec 17",
            img: "christmas-cutoff",
            job: "A final reminder to choose expedited shipping before midnight CT.",
          },
        ],
      },
      {
        slug: "cyber-monday",
        name: "Cyber Monday",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign designs",
        goal: "Three SpinGrip flash-sale designs: buy one, get the second 50% off, paired with the three-cuff offer and a free Dual Weight Pack.",
        emails: [
          {
            subject: "Buy one SpinGrip, get one 50% off.",
            preview: "One for you, one for a teammate. Mix any sport.",
            wait: "0",
            job: "SpinGrip on the field, sport picks and a Kommand Cuff offer",
            label: "Flash sale",
            img: "cm-flash",
            d: [502, 2048],
            m: [383, 2048],
          },
          {
            subject: "Buy one SpinGrip, get one 50% off.",
            preview: "One for you, one for a teammate. Mix any sport.",
            wait: "0",
            job: "Athlete-led field design with a Kommand Cuff offer",
            label: "Field design",
            img: "cm-field",
            d: [383, 2048],
            m: [383, 2048],
          },
          {
            subject: "Buy one SpinGrip, get one 50% off.",
            preview: "Shop by sport. Your second SpinGrip is half off.",
            wait: "0",
            job: "Product-led black design with a three-cuff offer",
            label: "Product design",
            img: "cm-product",
            d: [453, 2048],
            m: [453, 2048],
          },
        ],
      },
      {
        slug: "kollective-last-call",
        name: "Kollective last call",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign designs",
        goal: "A sunset-field design for the three-cuff offer, with a free weight pack and a clear shipping note.",
        emails: [
          {
            subject: "Buy 3 cuffs. The weight pack is on us.",
            preview:
              "Pick your colors. Cuffs ship now; weight packs ship after Christmas.",
            wait: "0",
            job: "Kommand Cuff last call with a sunset field hero",
            label: "Last call",
            img: "kollective-last-call",
            d: [1030, 2048],
            m: [1030, 2048],
          },
        ],
      },
      {
        slug: "launch",
        name: "Kommand Cuff launch",
        icon: "spark",
        kind: "campaign",
        startLabel: "Campaign",
        trigger: "Campaign to the email list",
        goal: "Launch a new product to a members-first list: tease it, tell the founder story, sign people up to the Kollective, open the doors to members for 48 hours, then the last call before the public launch.",
        emails: [
          {
            subject: "Something\u2019s coming for the other arm",
            preview:
              "SpinGrip built the throwing arm. Now we\u2019re coming for the other one.",
            wait: "0",
            job: "Teaser: limited first drop, Kollective gets first dibs",
            label: "Teaser",
            img: "launch",
            d: [900, 2208],
            m: [780, 1914],
          },
          {
            subject: "Built by players.",
            preview:
              "Every training tool I ever used was built for the throwing arm. Nobody built anything for the glove arm. So we did.",
            wait: "0",
            job: "Founder story from an ex-MLB player",
            label: "Founder",
            img: "players",
            d: [900, 2452],
            m: [780, 2126],
          },
          {
            subject: "Pick your colors.",
            preview:
              "White, black, red, blue, green. Monday, 10 AM. Kollective first.",
            wait: "0",
            job: "Five colors, three benefits, join before Monday",
            label: "Countdown",
            img: "colors",
            d: [900, 2834],
            m: [780, 2456],
          },
          {
            subject: "Doors are open, and only the Kollective is inside.",
            preview: "You have 48 hours before everyone else.",
            wait: "0",
            job: "Members-only opening: grab 3, the weight pack is free",
            label: "Doors open",
            img: "doors",
            d: [900, 3512],
            m: [780, 3043],
          },
          {
            subject: "Your head start ends tomorrow.",
            preview:
              "Tomorrow at 10 AM Central, the Kommand Cuff opens to everyone.",
            wait: "0",
            job: "Last call before the public launch",
            label: "Last call",
            img: "lastcall",
            d: [900, 1764],
            m: [780, 1529],
          },
        ],
      },
    ],
  },
  brands = [kemp, healthyHand, kitted],
  Qd = (i) => {
    let e = parseFloat(i) || 0;
    return i.endsWith("m")
      ? e / 60
      : i.endsWith("h")
        ? e
        : i.endsWith("d")
          ? e * 24
          : 0;
  },
  schedule = (i) => {
    let e = 0;
    return i.emails.map((t) => (e += Qd(t.wait)));
  },
  formatDelay = (i) =>
    i === 0
      ? "Instantly"
      : i < 1
        ? `${Math.round(i * 60)} min`
        : i < 24
          ? `${Math.round(i)} h`
          : `Day ${Math.round(i / 24)}`;
var featured = [
  "kemp/bf-5",
  "hh/bf-1",
  "kitted/opening-day",
  "kitted/players",
  "kemp/bf-2",
  "kitted/train-over-break",
  "hh/bf-early-access",
  "kitted/kollective-last-call",
  "kitted/christmas-cutoff",
  "kemp/bf-4",
  "hh/cm-founder",
  "kitted/colors",
  "kemp/cm-lash-tool",
  "hh/cm-last-call",
  "kemp/bf-3",
  "kitted/cm-field",
  "kemp/bf-7",
  "hh/cm-collection",
  "kemp/checkout-2",
  "kitted/launch",
  "kemp/bf-6",
  "hh/cm-last-call-orange",
  "kemp/welcome-1",
  "kitted/cm-product",
  "kemp/halloween-1",
  "hh/bf-public-launch",
  "kemp/reorder-1",
  "hh/bf-2",
  "kemp/bf-1",
  "kitted/cm-flash",
  "kemp/halloween-3",
  "hh/cm-last-call-catalog",
  "kemp/post-2",
  "hh/welcome-2",
  "kemp/cm-lash-edit",
  "kitted/lastcall",
  "kemp/welcome-2",
  "hh/checkout-1",
  "kemp/halloween-2",
  "hh/browse-4",
  "kemp/review-1",
  "hh/welcome-1",
  "kemp/winback-1",
  "kitted/doors",
  "kitted/season-setup",
];
var escapeText = (i) =>
    String(i ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;"),
  sequences = brands.flatMap((i) => i.flows),
  flows = sequences.filter((i) => i.kind !== "campaign"),
  countMessages = (i) => i.reduce((e, t) => e + t.emails.length, 0),
  triune = {
    id: "triune",
    sender: "TRIUNE",
    initials: "TR",
    tint: "#c1b4ef",
    at: "Concept",
    subject: "A little closer this Christmas.",
    label: "Welcome GIF",
    link: "triune",
  },
  byID = {};
for (let i of brands)
  for (let e of i.flows) {
    let t = schedule(e);
    e.emails.forEach((n, s) => {
      if (!n.img) return;
      let r = i.slug + "/" + n.img;
      byID[r] = {
        id: r,
        sender: i.sender,
        initials: i.initials,
        tint: i.tint,
        at: n.label ?? formatDelay(t[s]),
        subject: n.subject,
        link: [i.slug, e.slug, s + 1].join("/"),
      };
    });
  }
var slides = [triune, ...featured.map((i) => byID[i])],
  carousel = [slides.at(-1), ...slides, triune],
  avatar = (i) =>
    '<span class="mx-av" style="--tint:' +
    i.tint +
    '">' +
    i.initials +
    "</span>",
  slideHTML = (i, e) =>
    '<div class="mx-slide"' +
    (e < 3 ? ' data-side="' + (e - 1) + '"' : "") +
    '><button class="mx-fan-phone" type="button" data-pos="' +
    e +
    '" aria-label="Read ' +
    escapeText(i.sender + " \xB7 " + i.subject) +
    '"><span class="mx-fan-notif" aria-hidden="true">' +
    avatar(i) +
    "<span><b>" +
    escapeText(i.sender) +
    "</b>" +
    escapeText(i.label || i.subject) +
    "</span><time>" +
    (i.at === "Instantly" ? "now" : escapeText(i.at)) +
    '</time></span><span class="mx-fan-art"><img alt="" draggable="false" decoding="async"></span></button></div>';
function emailPage() {
  let i = `<div class="mx-back"><canvas class="scenery" aria-hidden="true"></canvas></div>
  <div class="mx-title"><div class="mx-overline"><a href="/work">All work</a><span>Email marketing \xB7 Klaviyo</span></div>
  <h1>Emails that follow up for you, <span class="accent">and actually reach the inbox.</span></h1></div>
  <div class="mx-body"><p class="work-lede">Welcome, browse, cart, post-purchase, replenishment and win-back flows I built in Klaviyo for Kemp Beauty and The Healthy Hand, plus Black Friday and Cyber Monday designs for all three brands and the Kommand Cuff launch for KITTED. Browse the flow emails and campaign designs below.</p>
  <div class="mx-hero-ctas"><a class="solid" href="#inbox">Open the inbox</a><a class="textlink" href="#deliver">Why they arrive</a></div></div>`,
    e = `<div class="mx-stats" aria-label="Email portfolio in numbers">
  <div><strong>${flows.length}</strong><span>Automated flows</span></div>
  <div><strong>${countMessages(flows)}</strong><span>Flow emails</span></div>
  <div><strong>${countMessages(sequences) - countMessages(flows)}</strong><span>Campaign emails</span></div>
  <div><strong>10\u201320%</strong><span>Offers for non-buyers</span></div></div>`,
    t =
      '<div class="mx-fan" role="region" aria-roledescription="carousel" aria-label="Featured email designs"><div class="mx-fan-track" id="mxFanTrack" tabindex="-1">' +
      carousel.map(slideHTML).join("") +
      '</div><span class="position" role="status" aria-atomic="true"></span></div>';
  return [
    "Email marketing",
    "emails",
    '<section class="mx-hero">' +
      i +
      t +
      "</section>" +
      e +
      '<section class="mx-slice" id="inbox"><div class="wrap"><span class="sec-kicker">Inbox explorer</span><h2>Inside the emails.</h2><div class="senders" aria-label="Choose a brand">' +
      brands
        .map(
          (n) => '<button data-brand="' + n.slug + '">' + n.name + "</button>",
        )
        .join("") +
      '<button data-brand="triune">TRIUNE \xB7 Concept</button></div><div class="desk"><div class="folders"><label for="folderChoice">Campaign or flow</label><select id="folderChoice"></select><p id="objective"></p><div class="threads"></div></div><div class="reading"><div class="byline"></div><div class="message" tabindex="0" aria-label="Scroll through the email"></div></div></div><p class="notation">The previews use a sample customer and masked codes. Some campaign titles come from the design headline. The TRIUNE concept is separate from the Klaviyo totals.</p></div></section><section class="mx-slice" id="deliver"><div class="wrap"><span class="sec-kicker">Deliverability \xB7 Kemp Beauty</span><h2>Why the welcome email went missing.</h2><div class="fix"><div><h3>What Gmail saw</h3><p>Klaviyo showed 11 active flows, but Gmail rejected the messages. The sending address used the root domain without a matching DKIM signature. Its DMARC policy told Gmail to reject mail that failed the check.</p></div><div><h3>What I changed</h3><p>I moved 32 emails onto the verified sending subdomain, including the A/B test variants. A signup test caught another sender setting in the confirmation email. I updated that too, then checked delivery in Gmail and Klaviyo.</p></div></div><a class="solid" href="/work/kemp-beauty">Read the Kemp Beauty case study</a></div></section><footer class="low"><a href="/#district">Explore the district</a><a class="textlink" href="/contact">Get in touch</a></footer>',
  ];
}
function mountInbox() {
  let i = (v) => document.querySelector(v),
    e = (v) => Array.from(document.querySelectorAll(v)),
    t = mailFiles,
    n = i("#mxFanTrack"),
    s = e(".mx-slide"),
    r = slides.length,
    o = matchMedia("(prefers-reduced-motion: reduce)"),
    a = () => s[1].getBoundingClientRect().width,
    l = -1,
    c = null,
    h = !1,
    u = 0;
  function d() {
    let v = Math.max(0, Math.min(r - 1, Math.round(n.scrollLeft / a())));
    if (v === l) return;
    let F = n.contains(document.activeElement);
    ((l = v),
      s.forEach((D, z) => {
        let B = z - v - 1,
          L = D.querySelector("button"),
          G = D.querySelector("img");
        (Math.abs(B) <= 1
          ? (D.dataset.side = String(B))
          : delete D.dataset.side,
          (D.inert = Math.abs(B) > 1),
          (L.tabIndex = B === 0 ? 0 : -1));
        let N = getOriginal(carousel[z].id);
        if (N) {
          let re = D.querySelector(".mx-fan-art");
          (Math.abs(B) <= 1 &&
            !re.querySelector(".kit-original") &&
            mountOriginal(N, re, !0),
            Math.abs(B) > 2 && re.firstChild && re.replaceChildren());
        } else
          (Math.abs(B) <= 3 &&
            !G.hasAttribute("src") &&
            (G.src = t[carousel[z].id]),
            Math.abs(B) > 5 &&
              G.hasAttribute("src") &&
              G.removeAttribute("src"));
      }),
      F && s[v + 1].querySelector("button").focus({ preventScroll: !0 }),
      (i(".mx-fan .position").textContent =
        slides[v].sender + ", " + slides[v].subject));
  }
  let f = (v) =>
    n.scrollTo({
      left: Math.max(0, Math.min(r - 1, v)) * a(),
      behavior: o.matches || Math.abs(v - l) > 1 ? "instant" : "smooth",
    });
  (n.addEventListener(
    "scroll",
    () => {
      (cancelAnimationFrame(u), (u = requestAnimationFrame(d)));
    },
    { passive: !0 },
  ),
    n.addEventListener("keydown", (v) => {
      let F = { ArrowLeft: l - 1, ArrowRight: l + 1, Home: 0, End: r - 1 }[
        v.key
      ];
      F != null && (v.preventDefault(), f(F));
    }),
    n.addEventListener("pointerdown", (v) => {
      ((h = !1),
        v.pointerType === "mouse" &&
          v.button === 0 &&
          (c = { x: v.clientX, left: n.scrollLeft }));
    }),
    n.addEventListener("pointermove", (v) => {
      if (!c || !(v.buttons & 1)) return;
      let F = c.x - v.clientX;
      (!h && Math.abs(F) < 5) ||
        ((h = !0),
        n.setPointerCapture(v.pointerId),
        n.classList.add("dragging"),
        (n.scrollLeft = c.left + F));
    }));
  function x() {
    ((c = null),
      n.classList.contains("dragging") &&
        (n.classList.remove("dragging"), f(Math.round(n.scrollLeft / a()))));
  }
  (n.addEventListener("pointerup", x),
    n.addEventListener("pointercancel", x),
    n.addEventListener("lostpointercapture", x),
    n.addEventListener("pointerleave", (v) => {
      n.hasPointerCapture(v.pointerId) || (c = null);
    }),
    n.addEventListener("click", (v) => {
      let F = v.target.closest(".mx-fan-phone");
      if (!F || (h && v.detail)) return;
      let D = +F.dataset.pos;
      (f((D - 1 + r) % r), w(carousel[D].link, !0));
    }),
    window.addEventListener("resize", () => {
      n.scrollLeft = a() * l;
    }),
    d());
  let M = i("#folderChoice"),
    m = i(".threads"),
    p = i(".message"),
    S = i("#objective"),
    _ = {
      slug: "triune",
      name: "TRIUNE",
      sender: "TRIUNE",
      tint: triune.tint,
      initials: "TR",
      flows: [
        {
          slug: "welcome",
          name: "Animated welcome concept",
          kind: "campaign",
          goal: "A Christmas welcome email I designed as an independent TRIUNE concept.",
          emails: [
            {
              subject: triune.subject,
              label: "Concept",
              wait: "0",
              img: "triune",
            },
          ],
        },
      ],
    },
    b = [...brands, _],
    C = null,
    P = null,
    E = (v) =>
      v.scrollIntoView({
        behavior: o.matches ? "instant" : "smooth",
        block: "start",
      });
  function w(v, F = !1, D = !1) {
    let [z, B, L] = v.split("/"),
      G = b.find((q) => q.slug === z) || brands[0],
      N = G.flows.find((q) => q.slug === B) || G.flows[0],
      re = Math.min(
        N.emails.length - 1,
        Math.max(0, (parseInt(L, 10) || 1) - 1),
      ),
      se = N.emails[re],
      K = schedule(N);
    (C !== G &&
      ((C = G),
      e("[data-brand]").forEach((q) =>
        q.setAttribute("aria-pressed", String(q.dataset.brand === G.slug)),
      ),
      (M.innerHTML = G.flows
        .map(
          (q) =>
            '<option value="' +
            q.slug +
            '">' +
            escapeText(q.name) +
            "</option>",
        )
        .join(""))),
      P !== N &&
        ((P = N),
        (M.value = N.slug),
        (S.textContent = N.goal),
        (m.innerHTML = N.emails
          .map(
            (q, oe) =>
              '<button data-id="' +
              (oe + 1) +
              '"><span>' +
              escapeText(q.label || formatDelay(K[oe])) +
              "</span><b>" +
              escapeText(q.subject) +
              "</b></button>",
          )
          .join("")),
        (m.scrollTop = 0),
        (m.scrollLeft = 0)),
      e(".threads button").forEach((q, oe) =>
        q.setAttribute("aria-pressed", String(re === oe)),
      ));
    let Y = G.slug === "triune" ? "triune" : G.slug + "/" + se.img;
    ((i(".byline").innerHTML =
      avatar(G) +
      "<div><b>" +
      escapeText(G.sender) +
      "</b><strong>" +
      escapeText(se.subject) +
      "</strong>" +
      (se.job ? "<p>" + escapeText(se.job) + "</p>" : "") +
      "</div>"),
      p.replaceChildren(),
      (p.scrollTop = 0));
    let Q = getOriginal(Y);
    if ((p.classList.toggle("original-message", !!Q), Q)) mountOriginal(Q, p);
    else if (t[Y]) {
      let q = new Image();
      ((q.alt = G.name + " \xB7 " + se.subject), (q.src = t[Y]), p.append(q));
    } else {
      let q = document.createElement("div");
      ((q.className = "stepCopy"),
        (q.innerHTML =
          "<h3>" +
          escapeText(formatDelay(K[re])) +
          " after the trigger</h3><p>" +
          escapeText(se.preview || se.job || se.subject) +
          "</p><small>This step has timing and copy only. Select another message to see its artwork.</small>"),
        p.append(q));
    }
    (D ||
      history.replaceState(
        null,
        "",
        "#" + G.slug + "/" + N.slug + "/" + (re + 1),
      ),
      F && E(i("#inbox")));
    let H = m.querySelector("[aria-pressed=true]");
    H &&
      (m.scrollWidth > m.clientWidth
        ? (m.scrollLeft = H.offsetLeft - m.offsetLeft)
        : (H.offsetTop < m.scrollTop ||
            H.offsetTop + H.offsetHeight > m.scrollTop + m.clientHeight) &&
          (m.scrollTop = H.offsetTop));
  }
  (e("[data-brand]").forEach((v) => (v.onclick = () => w(v.dataset.brand))),
    (M.onchange = () => w(C.slug + "/" + M.value)),
    (m.onclick = (v) => {
      let F = v.target.closest("button");
      F && w(C.slug + "/" + P.slug + "/" + F.dataset.id);
    }));
  let y = location.hash.slice(1),
    g = b.some((v) => y.startsWith(v.slug + "/"));
  (w(g ? y : "kemp/bfcm/1", !1, !0),
    g &&
      requestAnimationFrame(() =>
        i("#inbox").scrollIntoView({ block: "start" }),
      ));
}
export const inboxStats = {
  flows: flows.length,
  campaigns: countMessages(sequences) - countMessages(flows),
  emails: countMessages(sequences),
};
export { emailPage, mountInbox };
