export const campaignNotes = {
  'kitted/launch': {
    0: [{ title: 'The tease', copy: 'Hint at an upgrade for the glove arm and give the Kollective first dibs.' }],
    1: [{ title: 'The founder story', copy: 'An ex-MLB player explains why he built a trainer for the glove arm.' }],
    2: [{ title: 'The reveal', copy: 'Show all five colorways and tell readers when early access opens.' }],
    3: [
      { title: 'The hook', copy: 'Introduce the glove arm with “The other arm is here.”', at: '6%' },
      { title: 'The offer', copy: 'The Kollective gets a 48-hour head start before the public launch.', at: '30%' },
    ],
    4: [{ title: 'The reminder', copy: 'Give members a final chance to shop before the public launch at 10 AM Central.' }],
  },
};

export function stageName(entry, email) {
  if (entry.key !== 'kitted/launch') return email.label;
  return ({
    'Doors open': 'Early access',
    Founder: 'Founder story',
    Countdown: 'Color reveal',
  })[email.label] || email.label;
}

export function mountCampaignArchive(root, collections, fromFragment) {
  const find = (name) => root.querySelector('#archive-' + name);
  const available = collections.filter((collection) => collection.emails.some((email) => email.image));
  const brand = find('brand');
  const picker = find('collection');
  const steps = find('steps');
  const previous = find('previous');
  const next = find('next');
  const artwork = find('artwork');
  const image = find('art');
  const insights = find('insights');
  const fullLink = find('full-link');
  const modeButtons = root.querySelectorAll('[data-archive-mode]');
  const viewButtons = root.querySelectorAll('[data-archive-view]');
  let mode = 'campaign';
  let entry;
  let index;

  function setView(view) {
    artwork.hidden = view !== 'artwork';
    find('strategy').hidden = view !== 'strategy';
    viewButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.archiveView === view)));
  }

  function renderNotes(container, notes) {
    const content = document.createDocumentFragment();
    for (const { title, copy, at } of notes) {
      if (!copy) continue;
      const note = document.createElement('div');
      note.className = 'archive-note';
      if (at) note.style.setProperty('--note-position', at);
      const label = document.createElement('dt');
      label.textContent = title;
      const detail = document.createElement('dd');
      detail.textContent = copy;
      note.append(label, detail);
      content.append(note);
    }
    container.replaceChildren(content);
  }

  function renderEmail() {
    const email = entry.emails[index];
    const label = stageName(entry, email);
    const hasPrev = entry.emails.slice(0, index).some((candidate) => candidate.image);
    const hasNext = entry.emails.slice(index + 1).some((candidate) => candidate.image);
    previous.disabled = !hasPrev;
    next.disabled = !hasNext;
    steps.querySelector('[aria-current]')?.removeAttribute('aria-current');
    steps.querySelector('[data-archive-step="' + index + '"]').setAttribute('aria-current', 'step');
    const position = find('position');
    position.firstElementChild.textContent = label;
    position.lastElementChild.textContent = (index + 1) + ' of ' + entry.emails.length + ' emails';

    image.alt = 'Email design for “' + email.subject + '”';
    if (email.mobile) [image.width, image.height] = email.mobile;
    else {
      image.removeAttribute('width');
      image.removeAttribute('height');
    }
    const source = email.image + '-m.webp';
    if (image.getAttribute('src') !== source) image.src = source;
    artwork.scrollTop = 0;
    fullLink.href = '#' + entry.key + '/' + (index + 1);

    const notes = campaignNotes[entry.key]?.[index] ?? [
      { title: 'Creative focus', copy: email.job || email.preview || email.subject },
      { title: entry.campaign ? 'Place in the campaign' : 'Sends', copy: email.delay || label },
    ];
    insights.classList.toggle('has-annotations', notes.some((note) => note.at));
    renderNotes(find('annotations'), notes);
    renderNotes(find('strategy-notes'), [
      { title: entry.campaign ? 'Campaign goal' : 'Flow goal', copy: entry.goal },
      ...(!entry.campaign ? [{ title: 'Trigger', copy: entry.trigger }] : []),
      { title: 'Subject line', copy: email.subject },
      ...(email.preview ? [{ title: 'Preview text', copy: email.preview }] : []),
      ...notes,
    ]);
  }

  function defaultIndex(collection) {
    const preferred = collection.key === root.dataset.default ? Number(root.dataset.index) : 0;
    return collection.emails[preferred]?.image ? preferred : collection.emails.findIndex((email) => email.image);
  }

  function setEntry(collection, selected = defaultIndex(collection)) {
    const changed = entry !== collection;
    entry = collection;
    index = selected;
    picker.value = entry.key;
    find('intro').textContent = entry.key === 'kitted/launch'
      ? 'Early access for Kollective members'
      : entry.campaign ? entry.brandName : entry.brandName + ' · ' + entry.trigger;
    if (changed) {
      const content = document.createDocumentFragment();
      entry.emails.forEach((email, i) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.archiveStep = String(i);
        button.disabled = !email.image;
        const label = document.createElement('span');
        label.textContent = stageName(entry, email);
        const subject = document.createElement('small');
        subject.textContent = email.subject + (email.image ? '' : ' · Preview unavailable');
        button.append(label, subject);
        item.append(button);
        content.append(item);
      });
      steps.replaceChildren(content);
      setView('artwork');
    }
    renderEmail();
  }

  function filter(preferred, selected) {
    const options = available.filter((item) => item.campaign === (mode === 'campaign'));
    for (const option of brand.options) {
      option.disabled = Boolean(option.value && !options.some((item) => item.brand === option.value));
    }
    if (brand.selectedOptions[0]?.disabled) brand.value = '';
    const visible = options.filter((item) => !brand.value || item.brand === brand.value);
    if (!visible.length) return;
    picker.replaceChildren(...visible.map((item) => new Option(brand.value ? item.name : item.brandName + ' · ' + item.name, item.key)));
    modeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.archiveMode === mode)));
    setEntry(visible.find((item) => item.key === preferred) ?? visible[0], selected);
  }

  function fromLocation() {
    const target = fromFragment(location.hash);
    if (!target) return;
    mode = target.entry.campaign ? 'campaign' : 'flow';
    brand.value = target.entry.brand;
    filter(target.entry.key, target.index);
  }

  function move(direction) {
    const start = index;
    for (let i = start + direction; i >= 0 && i < entry.emails.length; i += direction) {
      if (!entry.emails[i].image) continue;
      index = i;
      renderEmail();
      return;
    }
  }

  modeButtons.forEach((button) => button.addEventListener('click', () => {
    mode = button.dataset.archiveMode;
    filter(entry.key);
  }));
  viewButtons.forEach((button) => button.addEventListener('click', () => setView(button.dataset.archiveView)));
  brand.addEventListener('change', () => filter(entry.key));
  picker.addEventListener('change', () => setEntry(available.find((item) => item.key === picker.value)));
  steps.addEventListener('click', (event) => {
    const button = event.target.closest('[data-archive-step]');
    if (!button || button.disabled) return;
    index = Number(button.dataset.archiveStep);
    renderEmail();
  });
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  filter(root.dataset.default);
  fromLocation();
  window.addEventListener('hashchange', fromLocation);
}
