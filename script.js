document.documentElement.classList.add('js');
const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function readPreference(key, storage) {
  try { return storage().getItem(key); } catch { return null; }
}
function savePreference(key, value, storage) {
  try { storage().setItem(key, value); } catch { /* Storage may be disabled. */ }
}
const local = () => localStorage;
const session = () => sessionStorage;

function setTheme(value) {
  root.dataset.theme = value;
  theme.setAttribute('aria-label', value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}
setTheme(readPreference('cb-theme', local) === 'light' ? 'light' : 'dark');
theme.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  savePreference('cb-theme', next, local);
});

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});

if (!readPreference('cb-intro', session) && !reducedMotion.matches) {
  document.querySelector('.loader').classList.add('play');
  savePreference('cb-intro', 'seen', session);
}

const slides = Array.from(document.querySelectorAll('.slide'));
const dots = Array.from(document.querySelectorAll('[data-slide]'));
const heroArt = document.querySelector('.hero-art');
const pause = document.querySelector('#pause');
const bird = document.querySelector('.bird');
const motionPaused = () => reducedMotion.matches || root.classList.contains('motion-paused');
let active = 0;
let rotation;
let userPaused = readPreference('cb-motion', local) === 'paused';

function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.hidden = i !== index;
    dots[i].setAttribute('aria-pressed', String(i === index));
  });
  active = index;
  heroArt.dataset.active = String(index);
}
function scheduleRotation(delay = 7000) {
  clearTimeout(rotation);
  if (!pause || motionPaused() || document.hidden) return;
  rotation = setTimeout(() => {
    if (!slides[active].contains(document.activeElement) && !document.querySelector('.hero').matches(':hover')) {
      showSlide((active + 1) % slides.length);
    }
    scheduleRotation();
  }, delay);
}
function setMotionControl() {
  root.classList.toggle('motion-paused', userPaused);
  for (const button of document.querySelectorAll('[data-motion]')) {
    button.hidden = reducedMotion.matches;
    button.textContent = userPaused ? 'Resume motion' : 'Pause motion';
  }
  if (pause) {
    pause.disabled = reducedMotion.matches;
    pause.textContent = reducedMotion.matches ? 'Rotation off' : root.classList.contains('motion-paused') ? 'Resume rotation' : 'Pause rotation';
  }
  scheduleRotation();
}
function toggleMotion() {
  userPaused = !userPaused;
  savePreference('cb-motion', userPaused ? 'paused' : 'playing', local);
  setMotionControl();
}
if (pause) pause.addEventListener('click', toggleMotion);
document.querySelectorAll('[data-motion]').forEach(button => button.addEventListener('click', toggleMotion));
dots.forEach((dot, i) => dot.addEventListener('click', () => {
  showSlide(i);
  scheduleRotation();
}));
document.addEventListener('visibilitychange', () => scheduleRotation());
reducedMotion.addEventListener('change', setMotionControl);
setMotionControl();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}
function launchBird() {
  if (motionPaused() || document.hidden) return;
  bird.classList.add('fly');
}
bird.addEventListener('animationend', () => bird.classList.remove('fly'));
setTimeout(launchBird, 3300);
setInterval(launchBird, 23000);

const canvas = document.querySelector('#particles');
const context = canvas.getContext('2d');
let flakes = [];
let previousTime = 0;
function resizeCanvas() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  flakes = Array.from({ length: innerWidth < 620 ? 12 : 28 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    size: 1.1 + Math.random() * 3.4,
    speed: 14 + Math.random() * 23,
    phase: Math.random() * Math.PI * 2
  }));
}
function animate(time) {
  const step = Math.min((time - previousTime) / 1000, .04);
  previousTime = time;
  context.clearRect(0, 0, innerWidth, innerHeight);
  if (!motionPaused()) {
    const light = root.dataset.theme === 'light';
    for (const flake of flakes) {
      flake.y = flake.y > innerHeight + 12 ? -12 : flake.y + step * flake.speed;
      const x = flake.x + Math.sin(time / 1500 + flake.phase) * 22;
      const alpha = light ? '#7776' : '#eee5';
      context.save();
      context.translate(x, flake.y);
      context.rotate(time / 1300 + flake.phase);
      context.fillStyle = alpha;
      context.beginPath();
      context.ellipse(0, 0, flake.size, flake.size * .42, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }
  requestAnimationFrame(animate);
}
if (context) {
  resizeCanvas();
  addEventListener('resize', resizeCanvas);
  requestAnimationFrame(animate);
}

const form = document.querySelector('#project-form');
if (form) {
  const selection = form.elements.service;
  const requested = new URLSearchParams(location.search).get('service');
  if (requested && Array.from(selection.options).some(option => option.value === requested)) {
    selection.value = requested;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const brief = [
      'CODEBREAK Creatives enquiry',
      '',
      'Name: ' + data.get('name').trim(),
      'Email: ' + data.get('email').trim(),
      'Service: ' + selection.selectedOptions[0].textContent,
      '',
      data.get('details').trim()
    ].join('\n');
    const subject = 'CODEBREAK enquiry: ' + selection.selectedOptions[0].textContent;
    const message = encodeURIComponent(brief);
    if (event.submitter?.value === 'email') {
      location.href = 'mailto:codebreakofficial1@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + message;
      return;
    }
    location.href = 'https://wa.me/94742651023?text=' + message;
  });
}
