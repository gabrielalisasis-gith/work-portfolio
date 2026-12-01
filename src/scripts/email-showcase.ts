type PreviewSize = 'desktop' | 'mobile';

interface Email {
  subject: string;
  preview?: string;
  job?: string;
  label: string;
  delay?: string;
  image?: string;
  desktop?: [number, number];
  mobile?: [number, number];
}

interface Collection {
  key: string;
  brand: string;
  brandName: string;
  name: string;
  campaign: boolean;
  goal: string;
  trigger: string;
  emails: Email[];
}

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const collections = JSON.parse(element('email-collection-data').textContent!) as Collection[];
const byKey = new Map(collections.map((collection) => [collection.key, collection]));
const archive = element('inbox');
const brandFilter = element<HTMLSelectElement>('email-brand');
const modeButtons = archive.querySelectorAll<HTMLButtonElement>('[data-email-mode]');
const cards = archive.querySelectorAll<HTMLElement>('[data-email-link]');
let mode = 'campaign';

function updateArchive() {
  let count = 0;
  cards.forEach((card) => {
    card.hidden = card.dataset.mode !== mode || Boolean(brandFilter.value && card.dataset.brand !== brandFilter.value);
    if (!card.hidden) count++;
  });
  modeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.emailMode === mode)));
  element('email-empty').hidden = count !== 0;
  const category = mode === 'campaign' ? 'campaigns' : 'automated flows';
  element('email-empty-type').textContent = category;
  element('email-filter-status').textContent = count === 1 ? '1 collection' : `${count} ${category}`;
}

modeButtons.forEach((button) => button.addEventListener('click', () => {
  mode = button.dataset.emailMode!;
  updateArchive();
}));
brandFilter.addEventListener('change', updateArchive);
element('email-clear-brand').addEventListener('click', () => {
  brandFilter.value = '';
  updateArchive();
  brandFilter.focus();
});

const reader = element<HTMLDialogElement>('email-reader');
const sequence = element('email-reader-list');
const jump = element<HTMLSelectElement>('email-reader-jump');
const art = element('email-reader-art');
const image = element<HTMLImageElement>('email-reader-image');
const previous = element<HTMLButtonElement>('email-reader-prev');
const next = element<HTMLButtonElement>('email-reader-next');
const deviceButtons = reader.querySelectorAll<HTMLButtonElement>('[data-email-device]');
const narrow = window.matchMedia('(max-width: 760px)');
let collection: Collection | undefined;
let current = 0;
let previewSize: PreviewSize = 'desktop';
let returnFocus: HTMLElement | null = null;

function fromFragment(hash: string) {
  const match = /^#([\w-]+\/[\w-]+)(?:\/(\d+))?$/.exec(hash);
  if (!match) return;
  const entry = byKey.get(match[1]);
  if (!entry) return;
  const requested = Number(match[2]) - 1;
  const index = entry.emails[requested]?.image ? requested : entry.emails.findIndex((email) => email.image);
  if (index >= 0) return { entry, index };
}

function previewable(direction: -1 | 1) {
  const emails = collection!.emails;
  for (let index = current + direction; index >= 0 && index < emails.length; index += direction) {
    if (emails[index].image) return index;
  }
  return -1;
}

function renderSequence(entry: Collection) {
  const items = document.createDocumentFragment();
  const options = document.createDocumentFragment();
  entry.emails.forEach((email, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.className = 'email-sequence-step';
    button.type = 'button';
    button.dataset.index = String(index);
    button.disabled = !email.image;
    button.textContent = email.subject;
    const meta = document.createElement('small');
    meta.textContent = email.image ? email.label : `${email.label} · Preview unavailable`;
    button.append(meta);
    item.append(button);
    items.append(item);

    const option = new Option(`${index + 1}. ${email.subject}`, String(index));
    option.disabled = !email.image;
    options.append(option);
  });
  sequence.replaceChildren(items);
  sequence.parentElement!.scrollTop = 0;
  jump.replaceChildren(options);
  element('email-reader-brand').textContent = entry.brandName;
  element('email-reader-title').textContent = entry.name;
  element('email-reader-goal').textContent = entry.goal;
  element('email-reader-trigger').textContent = entry.campaign ? entry.trigger : `Trigger · ${entry.trigger}`;
}

function renderImage() {
  const email = collection!.emails[current];
  const device = narrow.matches ? 'mobile' : previewSize;
  const dimensions = email[device];
  art.dataset.size = device;
  image.alt = `Email design for “${email.subject}”`;
  if (dimensions) [image.width, image.height] = dimensions;
  else {
    image.removeAttribute('width');
    image.removeAttribute('height');
  }
  const source = `${email.image}-${device === 'desktop' ? 'd' : 'm'}.webp`;
  if (image.getAttribute('src') !== source) image.src = source;
  art.scrollTop = 0;
  deviceButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.emailDevice === device)));
}

function renderEmail() {
  const entry = collection!;
  const email = entry.emails[current];
  element('email-reader-subject').textContent = email.subject;
  element('email-reader-description').textContent = email.job || email.preview || '';
  const trigger = entry.campaign ? '' : `${entry.trigger} · `;
  const delay = email.delay && email.delay !== 'Sent instantly'
    ? email.delay.replace(' later', current === 0 ? ' after the trigger' : ` after email ${current}`)
    : email.delay;
  element('email-reader-timing').textContent = `${trigger}${delay || email.label}`;
  element('email-reader-position').textContent = `${current + 1} of ${entry.emails.length}`;
  previous.disabled = previewable(-1) < 0;
  next.disabled = previewable(1) < 0;
  jump.value = String(current);
  sequence.querySelector('[aria-current]')?.removeAttribute('aria-current');
  sequence.children[current]?.firstElementChild?.setAttribute('aria-current', 'step');
  renderImage();
}

function selectEmail(index: number) {
  if (!collection?.emails[index]?.image || index === current) return;
  current = index;
  history.replaceState(history.state, '', `#${collection.key}/${current + 1}`);
  renderEmail();
  revealCurrentStep();
}

function showEmail(entry: Collection, index: number) {
  if (collection !== entry) renderSequence(entry);
  collection = entry;
  current = index;
  renderEmail();
  if (!reader.open) reader.showModal();
  revealCurrentStep();
}

function revealCurrentStep() {
  if (narrow.matches) return;
  const selected = sequence.children[current] as HTMLElement;
  const sidebar = sequence.parentElement!;
  const upper = selected.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
  const lower = upper + selected.offsetHeight;
  if (upper < 0) sidebar.scrollTop += upper - 8;
  else if (lower > sidebar.clientHeight) sidebar.scrollTop += lower - sidebar.clientHeight + 8;
}

document.querySelectorAll<HTMLAnchorElement>('[data-email-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = fromFragment(link.hash);
    if (!target) return;
    event.preventDefault();
    returnFocus = link;
    history.pushState({ emailShowcase: true }, '', link.hash);
    showEmail(target.entry, target.index);
  });
});

function syncFragment() {
  const target = fromFragment(location.hash);
  if (target) {
    if (!reader.open && !returnFocus) archive.scrollIntoView({ behavior: 'instant' });
    showEmail(target.entry, target.index);
  } else if (reader.open) {
    reader.close();
  }
}

reader.addEventListener('close', () => {
  if (fromFragment(location.hash)) {
    if (history.state?.emailShowcase) history.back();
    else history.replaceState(history.state, '', '#inbox');
  }
  const resume = returnFocus?.isConnected && !returnFocus.hidden ? returnFocus : element('email-gallery-title');
  resume.focus({ preventScroll: true });
  returnFocus = null;
});

sequence.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-index]');
  if (button) selectEmail(Number(button.dataset.index));
});
jump.addEventListener('change', () => selectEmail(Number(jump.value)));
previous.addEventListener('click', () => selectEmail(previewable(-1)));
next.addEventListener('click', () => selectEmail(previewable(1)));
deviceButtons.forEach((button) => button.addEventListener('click', () => {
  previewSize = button.dataset.emailDevice as PreviewSize;
  renderImage();
}));
narrow.addEventListener('change', () => { if (reader.open) renderImage(); });
window.addEventListener('hashchange', syncFragment);
syncFragment();
