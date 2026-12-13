import { createLaunchpad } from './launchpad.js';

const stages = [
  ['Sketch an idea', 'A pencil draws a lightbulb on a blueprint.'],
  ['Light the prototype', 'The lightbulb glows.'],
  ['Ship multiple products', 'Three rockets launch for Yggdrasil, payroll and order management.'],
];

// A standalone module lets the hero start while the rest of the page is still loading.
function initReveal() {
  const scene = document.querySelector('.scene');
  const canvas = scene.querySelector('canvas');
  if (!canvas.getContext('2d')?.roundRect) return;

  const style = getComputedStyle(scene);
  // A cached stylesheet from before Blueprint may lack these millisecond tokens.
  const duration = parseFloat(style.getPropertyValue('--motion-signal')) || 3000;
  const expand = parseFloat(style.getPropertyValue('--motion-expand')) || 850;
  const transfer = expand / duration;
  const draw = createLaunchpad(canvas, transfer);
  const roles = [...document.querySelectorAll('[data-beat]')];
  const caption = scene.querySelector('figcaption');
  const playback = scene.querySelector('[data-play]');
  const next = scene.querySelector('[data-next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let position = 0;
  let frame = 0;
  let previous = null;
  let selected = -1;
  let active = false;
  let visible = false;

  function render(stage = Math.min(2, Math.floor(position))) {
    draw(position);
    if (selected === stage) return;
    selected = stage;
    roles.forEach((role, i) => role.setAttribute('aria-pressed', String(stage === i)));
    caption.textContent = '0' + (stage + 1) + ' / 03  ·  ' + stages[stage][0];
    canvas.setAttribute('aria-label', stages[stage][1]);
  }

  function tick(now) {
    if (previous !== null) position = Math.min(3, position + (now - previous) / duration);
    previous = now;
    render();
    if (position === 3) setPlaying(false);
    else frame = requestAnimationFrame(tick);
  }

  // Leaving the viewport suspends time without changing a visitor's pause choice.
  function schedule() {
    cancelAnimationFrame(frame);
    previous = null;
    if (visible && !document.hidden && active) frame = requestAnimationFrame(tick);
  }

  function setPlaying(value) {
    active = value && !reduced.matches;
    playback.textContent = active ? 'Pause' : position === 3 ? 'Replay' : 'Play';
    playback.hidden = reduced.matches;
    schedule();
  }

  function inspect(i) {
    position = i + 1;
    setPlaying(false);
    render(i);
  }

  roles.forEach((role, i) => {
    role.disabled = false;
    role.addEventListener('click', () => inspect(i));
  });
  next.addEventListener('click', () => inspect((selected + 1) % stages.length));
  playback.addEventListener('click', () => {
    if (active) return setPlaying(false);
    if (position === 3) position = 0;
    render();
    setPlaying(true);
  });

  // Do not depend on the observer's first notification. The canvas has no
  // layout box until the poster has been replaced.
  function syncVisibility(event) {
    const rect = canvas.getBoundingClientRect();
    const inView = rect.bottom >= 0 && rect.top <= window.innerHeight;
    if (inView === visible && (event?.type === 'scroll' || event?.type === 'resize')) return;
    visible = inView;
    schedule();
  }

  reduced.addEventListener('change', () => inspect(2));
  if (reduced.matches) inspect(2);
  else {
    render();
    setPlaying(true);
  }
  scene.classList.add('ready');
  syncVisibility();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const inView = entries[entries.length - 1].isIntersecting;
      if (visible === inView) return;
      visible = inView;
      schedule();
    });
    observer.observe(canvas);
  } else {
    window.addEventListener('scroll', syncVisibility, { passive: true });
    window.addEventListener('resize', syncVisibility);
  }
  document.addEventListener('visibilitychange', syncVisibility);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncVisibility();
  });
}

initReveal();
