// Slugs match the company case studies so a shared gallery link keeps its context.
export const adBrands = {
  kitted: {
    name: "KITTED",
    copy: "For SpinGrip, I paired close-ups of the grip with shots from the field. I also turned a pitching coach’s email into a series of testimonial ads.",
  },
  "kemp-beauty": {
    name: "Kemp Beauty",
    copy: "I used a timer, a weekly organizer and an empty salon chair to show how at-home lashes fit into a routine. For Black Friday, I put the kit and the offer first.",
  },
  "the-healthy-hand": {
    name: "The Healthy Hand",
    copy: "Two takes on the same Black Friday text campaign. One leads with the biggest discount. The other shows exactly how much to spend for each offer.",
  },
  livehowyouwant: {
    name: "LiveHowYouWant",
    copy: "I designed social posts for EDC Las Vegas, from the first show announcements to an invitation for fans to join a themed shuttle ride.",
  },
};

export const galleryPath = "/work/static-ads";
export const brandGallery = slug => adBrands[slug] ? galleryPath + "#" + slug : null;

function ad(brand, file, title, alt, width = 1080, height = 1350) {
  return { brand, src: "/images/ads/" + brand + "/" + file, title, alt, width, height };
}
const kitted = (...args) => ad("kitted", ...args);
const kemp = (...args) => ad("kemp-beauty", ...args);
const healthy = (...args) => ad("the-healthy-hand", ...args);
const live = (...args) => ad("livehowyouwant", ...args);

// The opening four designs also appear on Work. Keep the feed and Story pair together.
export const ads = [
  kitted("spingrip-duo.webp", "SpinGrip duo", "Two hands wearing SpinGrip gloves hold a baseball and a softball over the clay. Buy one, get one 50% off."),
  kemp("glam-in-minutes.webp", "Glam in minutes", "A pink timer next to pre-glued lash clusters illustrates the three steps to apply them.", 896, 1120),
  live("edc-week.jpeg", "EDC Week 2026", "Fireworks over Las Vegas announce the first round of EDC Week shows."),
  healthy("black-friday-tiers.webp", "Black Friday offers", "Shay with detox tea and the two Black Friday offers, 20% off orders of $75 and 30% off orders of $120."),
  kemp("last-call.webp", "Last call", "Hands frame a pink makeup bag with lashes and tools for the final night of the sale."),
  kitted("baseball.webp", "Black Friday baseball", "A hand grips a baseball against black beside a $10 KITTED Cash and free course offer."),
  kemp("week-sorted.webp", "Your week, sorted", "A seven-day pink organizer with lash clusters illustrates the wear time of a set.", 896, 1120),
  kitted("sunset.webp", "Five-star review", "A customer review about throwing accuracy sits over a baseball field at sunset."),
  kitted("athlete.webp", "More accuracy, more spin", "A player crosses the field with a five-star review from a SpinGrip buyer."),
  live("shuttle-takeover.webp", "EDC shuttle takeover", "Minions celebrate on a neon-lit bus in a carousel cover for the EDC shuttle takeover."),
  live("shuttle-invite.webp", "Shuttle invitation", "A Minion with a pink megaphone invites fans to join the first day of the shuttle takeover."),
  kemp("appointment.webp", "Skip the lash appointment", "An open lash box sits on an empty pink salon chair to promote at-home application.", 896, 1120),
  kitted("home-plate.webp", "SpinGrip on the base", "A black training grip on a white base with the Black Friday offer and course covers."),
  kemp("its-open-feed.webp", "Pink Power launch · Feed", "Lashes and accessories float above a pink bag in the $89 Pink Power Lash Kit feed ad."),
  kemp("its-open-story.webp", "Pink Power launch · Story", "Vertical Story layout for the $89 Pink Power Lash Kit launch.", 1080, 1920),
  kitted("football.webp", "Football training", "A player holds a football on the field alongside the free throwing course offer."),
  kemp("inside-the-kit.webp", "Inside the kit", "A flat lay shows the four lash boxes, accessories and bag in the members-only offer."),
  kitted("stadium.webp", "Muscle memory", "A pitching coach’s quote above a gloved hand holding a baseball under stadium lights."),
  healthy("black-friday.webp", "Black Friday spotlight", "Shay holds two products below a headline announcing up to 30% off for Black Friday."),
  kitted("inbox.webp", "From a coach’s inbox", "An email from a pitching coach appears on a phone in a dugout at dusk."),
  kemp("early-access.webp", "Early access", "The Pink Power Lash Kit behind a velvet rope announces early access for subscribers."),
  kitted("dugout.webp", "Softball close-up", "A glove and SpinGrip on a fence highlight the Black Friday KITTED Cash offer."),
  kemp("tomorrow.webp", "Launch reminder", "Morning light falls on the lash kit and a cup of coffee ahead of the 7 a.m. launch."),
  kitted("coach-email.webp", "This is a winner", "A pitching coach’s testimonial appears on an email card alongside a black SpinGrip."),
  kitted("pitcher.webp", "A coach’s review", "A pitcher seen through the fence with a coach’s quote about training with SpinGrip."),
  kemp("lash-edit.webp", "The Lash Edit", "Three ribbon-wrapped lash boxes and a pink tool show the buy-two-get-one offer."),
  kitted("softball.webp", "Softball training", "A softball and SpinGrip beside a white base with the free course offer above."),
  kemp("cyber-monday.webp", "Cyber Monday", "Stacked lash boxes showcase the Cyber Monday offer with a free lash tool."),
  kitted("stocking.webp", "Stocking stuffer", "A black SpinGrip peeks out of a red Christmas stocking beside the under-$40 gift message."),
  kemp("something-extra.webp", "A little something extra", "A gift card tucked into the pink kit advertises a $15 credit toward the next order."),
  kitted("coach-gift.webp", "Holiday gift pick", "A coach demonstrates SpinGrip below a holiday gift headline and above his testimonial."),
  kemp("lash-kit.webp", "Lash kit at home", "A pink Kemp Beauty bag, lash box and styling tools arranged on sunlit bedding.", 626, 839),
  kitted("under-the-tree.webp", "Under the tree", "A softball and gray SpinGrip among wrapped presents in a holiday performance ad."),
];
