// One set of destinations drives the building labels, accessible index and project reader.
import { photos, pieces, mailFiles } from './assets.json';
import { adBrands, ads, brandGallery, galleryPath } from '../data/static-ads.js';
import { projectURL, categoryURL } from './projects.js';

const project = (name, title, copy, image, id, steps = []) => ({
  name, title, copy, image: photos[image], url: projectURL(id), steps,
});
const email = (name, title, image, hash) => ({
  name, title, image, url: categoryURL('email') + '#' + hash,
});
const campaign = (brand, file) => {
  const ad = ads.find(item => item.brand === brand && item.src.split('/').pop().split('.')[0] === file);
  return { name: adBrands[brand].name, title: ad.title, image: ad.src, url: brandGallery(brand) };
};
export const destinations = [
  {
    id: 'web', name: 'Websites & Applications', short: 'Websites & Apps',
    intro: 'From the pages a customer sees to the tools a team uses behind the scenes.',
    action: 'All web projects', url: categoryURL('web'),
    items: [
      project('Cordelia ARC', 'From referral to intake', 'I connected a public referral form to the staff pipeline so a family’s submission goes straight to the intake team.', 0, 0),
      project('Sell Ready AI', 'A searchable podcast archive', 'I built a reusable Shopify theme for consulting services, assessments and a library of podcast episodes.', 4, 4),
      project('BSU STEER Hub', 'A university research portal', 'I worked on the front end of the university’s research dashboard, including its live project updates.', 8, 8),
    ],
  },
  {
    id: 'automation', name: 'Automation & CRM',
    intro: 'How I connect forms, bookings and inboxes to the right customer records.',
    action: 'All automation projects', url: categoryURL('systems'),
    items: [
      project('LiveHowYouWant', 'Affiliate inbox routing', 'I built a Zap that checks incoming mail for affiliate signups, extracts the details and updates the matching contact. Other messages leave the CRM untouched.', 9, 3, ['Gmail', 'Zapier', 'LeadConnector']),
      project('Supreme Club Tours', 'One booking form, six paths', 'I routed reservations by event so the correct date and time reach each contact in GoHighLevel.', 10, 9, ['Booking', 'Zapier', 'GoHighLevel']),
      project('Cordelia ARC', 'Getting referrals to staff', 'I connected intake submissions to a shared queue where staff can review and assign each referral.', 0, 0, ['Referral', 'Intake queue', 'Staff']),
      project('Orange Ashes', 'Digital order fulfillment', 'I set up a GoHighLevel store that takes payment and delivers the purchased product by email.', 5, 7, ['Store', 'Payment', 'Delivery']),
    ],
  },
  {
    id: 'shopify', name: 'Shopify & E-commerce', short: 'Shopify Stores',
    intro: 'A closer look at the storefronts, product pages and buying experiences I built.',
    action: 'All Shopify projects', url: categoryURL('shopify'),
    items: [
      { ...project('KITTED', 'Kommand Cuff bundles', 'I built the product configurator and cart logic that adds a free weight pack when a shopper selects three cuffs.', 1, 2), image: '/images/work/kitted-kommand-cuff.webp' },
      { ...project('Kemp Beauty', 'A four-box lash kit', 'I built the selection flow that lets shoppers choose four lash boxes for a single Pink Power kit.', 3, 6), image: '/images/work/kemp-beauty-pdp.webp' },
      project('The Healthy Hand', 'A storefront for wellness products', 'I redesigned nine pages and linked Black Friday emails to prefilled carts that qualified for the offer.', 6, 10),
    ],
  },
  {
    id: 'email', name: 'Email Marketing',
    intro: 'Explore the campaigns and automated emails I designed for Klaviyo.',
    action: 'Browse all emails', url: categoryURL('email'),
    items: [
      email('KITTED', 'Training over the break', pieces[9], 'kitted/december/3'),
      email('Kemp Beauty', 'Black Friday launch', mailFiles['kemp/bf-5'], 'kemp/bfcm/5'),
      email('TRIUNE', 'Christmas welcome concept', mailFiles.triune, 'triune/welcome/1'),
      email('The Healthy Hand', 'Thanksgiving early access', mailFiles['hh/bf-1'], 'hh/bfcm/1'),
    ],
  },
  {
    id: 'ads', name: 'Ad Design',
    intro: 'Static ads and social graphics for product launches, seasonal offers and live events.',
    action: 'View all ' + ads.length + ' designs', url: galleryPath,
    items: [
      campaign('kitted', 'spingrip-duo'), campaign('kemp-beauty', 'its-open-feed'),
      campaign('livehowyouwant', 'edc-week'), campaign('the-healthy-hand', 'black-friday-tiers'),
    ],
  },
  {
    id: 'about', name: 'About Me', action: 'More about me', url: '/about',
    intro: 'I’m Gab Alisasis, based in Batangas, Philippines. The bay here inspired this little corner of my portfolio.',
    detail: 'I work across web development, e-commerce and operations. I like connecting what customers see with what happens after they click, buy or book.',
  },
  {
    id: 'contact', name: 'Contact', action: 'Get in touch', url: '/contact',
    intro: 'Have a project in mind?',
    detail: 'Tell me what you’re building, what you need help with and when you’d like to get started.',
  },
];
