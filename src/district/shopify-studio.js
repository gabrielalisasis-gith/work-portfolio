// Six 60° bays repeat the three projects so the next turn is always a short one.
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const scene = $('.scene');
const hall = $('.hall');
const bays = all('.bay');
const tabs = all('[data-select]');
const cards = all('.feature article');
const scripts = all('#explanation > div');
const host = $('.host');
const explain = $('#explain');
const viewer = $('dialog');
const screens = all('.project');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let station = 0;
let current = 0;
let angle = 0;
let flight, gesture, rest, pointer;
const mod = (n, length) => ((n % length) + length) % length;

function aim(degrees) {
  angle = degrees;
  hall.style.setProperty('--yaw', degrees + 'deg');
  // Only the nearby displays can be visible, including at wide aspect ratios.
  bays.forEach((bay,i) => {
    const offset = Math.abs(mod(degrees - i * 60 + 180, 360) - 180);
    bay.style.visibility = offset < 97 ? 'visible' : 'hidden';
  });
}
aim(0);
function turnTo(degrees) {
  cancelAnimationFrame(flight);
  if (reduced.matches) return aim(degrees);
  const start = performance.now();
  const origin = angle;
  const duration = Math.min(920, 270 + 10 * Math.abs(origin - degrees));
  function step(now) {
    const fraction = Math.min(1, Math.max(0, (now - start) / duration));
    const ease = (1 - Math.cos(fraction * Math.PI)) / 2;
    aim(origin + (degrees - origin) * ease);
    if (fraction < 1) flight = requestAnimationFrame(step);
  }
  flight = requestAnimationFrame(step);
}

// Keep the two still poses at full resolution. Intermediate frames are
// smaller renders of the articulated model, downloaded only in this studio.
const [pose, presenting, sheet] = host.querySelectorAll('img');
let frame = 0;
let animationReady = false;
function setFrame(n) {
  frame = n;
  if (n > 0 && n < 12) {
    const x = -25 * ((n-1)%4);
    const y = -100/3 * Math.floor((n-1)/4);
    sheet.style.transform = 'translate(' + x + '%, ' + y + '%)';
  }
  pose.style.opacity = n === 0 ? 1 : 0;
  presenting.style.opacity = n === 12 ? 1 : 0;
  sheet.style.opacity = n > 0 && n < 12 ? 1 : 0;
}
function gestureTo(end) {
  clearTimeout(rest);
  cancelAnimationFrame(gesture);
  const from = frame;
  if (from === end) return;
  if (!animationReady || reduced.matches) return setFrame(0);
  const start = performance.now();
  function step(now) {
    const dist = Math.min(Math.abs(end - from), Math.round(Math.max(0,now-start)/44));
    const next = from + dist * Math.sign(end - from);
    if (frame !== next) setFrame(next);
    if (next !== end) gesture = requestAnimationFrame(step);
  }
  gesture = requestAnimationFrame(step);
}
function present() {
  if (reduced.matches) return;
  gestureTo(12);
  rest = setTimeout(() => gestureTo(0), 2800);
}
Promise.all([pose.decode(), sheet.decode(), presenting.decode()]).then(() => {
  animationReady = true;
  if (!viewer.open && !document.hidden && !pointer && !current && !expanded) present();
}).catch(() => { /* The written tour and navigation are independent of the renders. */ });
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    gestureTo(0);
    turnTo(station*60);
  }
});

// The short guide text is always available, including on devices without voices.
const listen = $('#listen');
const speaker = window.speechSynthesis;
let utterance;
let expanded = false;
function stopVoice() {
  if (!utterance) return;
  utterance = null;
  speaker.cancel();
  listen.querySelector('span').textContent = 'Listen';
}
if (speaker && window.SpeechSynthesisUtterance) {
  const voices = () => {
    listen.hidden = !speaker.getVoices().some(v => /^en\b/i.test(v.lang));
  };
  voices();
  speaker.addEventListener('voiceschanged',voices);
  listen.addEventListener('click', () => {
    if (utterance) return stopVoice();
    $('#status').textContent = '';
    const message = new SpeechSynthesisUtterance(scripts[current].querySelector('p:not([hidden])').textContent);
    message.lang = 'en-US';
    message.rate = .98;
    message.onend = () => { if (message === utterance) stopVoice(); };
    message.onerror = () => {
      if (message !== utterance) return;
      stopVoice();
      $('#status').textContent = 'Audio unavailable on this device.';
    };
    utterance = message;
    listen.querySelector('span').textContent = 'Stop';
    speaker.speak(message);
    present();
  });
}
window.addEventListener('pagehide',stopVoice);
document.addEventListener('visibilitychange',() => { if (document.hidden) stopVoice(); });
function transcript(detail) {
  stopVoice();
  $('#status').textContent = '';
  expanded = detail;
  explain.setAttribute('aria-expanded',String(detail));
  host.setAttribute('aria-expanded',String(detail));
  host.setAttribute('aria-label',detail ? 'Return to the guide introduction' : 'Ask the robot guide how it works');
  explain.textContent = detail ? 'Back to overview' : 'How it works';
  const [intro, how] = scripts[current].children;
  intro.hidden = detail;
  how.hidden = !detail;
}
function toggleExplanation() {
  transcript(!expanded);
  if (expanded) present();
  else gestureTo(0);
  $('#explanation').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
}
host.addEventListener('click',toggleExplanation);
explain.addEventListener('click',toggleExplanation);

function select(delta) {
  if (delta && document.activeElement?.matches('.display')) document.activeElement.blur();
  station += delta;
  current = mod(station,tabs.length);
  turnTo(station*60);
  if (!delta) return;
  tabs.forEach((tab,i) => {
    tab.setAttribute('aria-pressed',String(i === current));
    scripts[i].hidden = cards[i].hidden = screens[i].hidden = i !== current;
  });
  bays.forEach((bay,i) => {
    const active = mod(station,bays.length) === i;
    bay.setAttribute('aria-hidden',String(!active));
    bay.querySelector('button').tabIndex = active ? 0 : -1;
  });
  transcript(false);
  present();
}
$('.next').addEventListener('click',() => select(1));
$('.prev').addEventListener('click',() => select(-1));
tabs.forEach((tab,i) => tab.addEventListener('click', () => {
  if (i !== current) select(mod(i-current, tabs.length) === 1 ? 1 : -1);
}));
document.addEventListener('keydown',e => {
  if (viewer.open || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const moveFocus = e.target.matches('nav button, .display, .inspect, .actions a');
  select(e.key === 'ArrowLeft' ? -1 : 1);
  if (moveFocus) tabs[current].focus({preventScroll:true});
});

// A small shift in the viewing angle gives the nearer guide more parallax
// than the walls. Return to a level view while reading a storefront.
function look(x = 0, y = 0) {
  scene.style.setProperty('--look-x',x + 'deg');
  scene.style.setProperty('--look-y',y + 'deg');
  scene.style.setProperty('--near-x',x * 2.2 + 'cqh');
  scene.style.setProperty('--near-y',y * -2.2 + 'cqh');
}
scene.addEventListener('pointermove',e => {
  if (pointer || reduced.matches || e.pointerType !== 'mouse') return;
  const bounds = scene.getBoundingClientRect();
  const x = (e.clientX-bounds.left)/bounds.width - .54;
  const y = (e.clientY-bounds.top)/bounds.height - .53;
  if (Math.abs(x) < .22 && Math.abs(y) < .32) look();
  else look(-2.6*x,1.5*y);
});
scene.addEventListener('pointerleave',() => look());
reduced.addEventListener('change', () => look());

// Horizontal dragging moves the actual camera. Preserve vertical scroll and pinch.
scene.addEventListener('pointerdown',e => {
  if (!e.isPrimary || e.button || e.target.closest('.prev,.next,.host')) return;
  look();
  pointer = {id:e.pointerId, start:e.clientX, y:e.clientY, dragging:false};
});
scene.addEventListener('pointermove',e => {
  if (pointer?.id !== e.pointerId) return;
  const dx = e.clientX - pointer.start;
  if (!pointer.dragging) {
    if (Math.abs(dx) < 9 || Math.abs(dx) <= Math.abs(e.clientY - pointer.y)) return;
    pointer.dragging = true;
    scene.setPointerCapture(e.pointerId);
    cancelAnimationFrame(flight);
  }
  if (!reduced.matches) aim(station*60 - Math.max(-60,Math.min(60, dx/scene.clientWidth*110)));
});
function release(e) {
  if (pointer?.id !== e.pointerId) return;
  const {start,dragging} = pointer;
  pointer = null;
  if (!dragging) return;
  const dx = e.clientX - start;
  select(e.type === 'pointerup' && Math.abs(dx) > Math.min(70,scene.clientWidth*.1) ? -Math.sign(dx) : 0);
}
for (const event of ['pointerup','pointercancel','lostpointercapture']) scene.addEventListener(event, release);
scene.addEventListener('pointerleave',() => { if (!pointer?.dragging) pointer = null; });

// A separate, scrollable viewer keeps the original screenshots out of the room texture.
function openStore() {
  stopVoice();
  $('#screen-title').textContent = tabs[current].textContent;
  viewer.showModal();
  viewer.scrollTop = 0;
}
all('.inspect').forEach(button => button.addEventListener('click',openStore));
bays.forEach((bay,i) => bay.querySelector('button').addEventListener('click',() => {
  const step = mod(i - station,bays.length);
  if (!step) openStore();
  else {
    select(step > bays.length/2 ? step - bays.length : step);
    tabs[current].focus({preventScroll:true});
  }
}));
$('#close').addEventListener('click',() => viewer.close());
viewer.addEventListener('click',e => { if (e.target === viewer) viewer.close(); });
screens.forEach((screen,i) => {
  const pane = screen.querySelector('.canvas');
  const image = pane.querySelector('img');
  const zoom = screen.querySelector('.zoom');
  const choices = screen.querySelectorAll('[data-src]');
  function magnify(on) {
    pane.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-pressed',String(on));
    zoom.textContent = on ? 'Fit to screen' : 'Zoom in';
    pane.scrollTo(0,0);
  }
  function toggle() { magnify(!pane.classList.contains('zoomed')); }
  zoom.addEventListener('click',toggle);
  image.addEventListener('click',toggle);
  choices.forEach(button => button.addEventListener('click', () => {
    magnify(false);
    choices.forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    image.alt = tabs[i].textContent + ' ' + button.textContent;
    pane.classList.toggle('long',button.dataset.src.startsWith('/images/email/'));
    image.src = button.dataset.src;
  }));
  viewer.addEventListener('close',() => magnify(false));
});
