const viewport = document.querySelector('.escena-inicio');

const panel = document.querySelector('.escena-panel');
const frame = panel.querySelector('iframe');
let objectLink;

let velocity = 0;
let scrollFrame = 0;
let previousTime;

function scrollScene(time) {
  const elapsed = previousTime === undefined ? 0 : Math.min(time - previousTime, 32);
  viewport.scrollTop += velocity * elapsed;
  previousTime = time;
  scrollFrame = requestAnimationFrame(scrollScene);
}

function stopScrolling() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  previousTime = undefined;
}

viewport.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || panel.open) return;
  const y = event.clientY - viewport.getBoundingClientRect().top;
  const edge = Math.min(100, viewport.clientHeight * 0.2);
  const bottom = viewport.clientHeight - edge;
  velocity = y < edge ? (y - edge) / edge : Math.max(0, y - bottom) / edge;
  if (!velocity) stopScrolling();
  else if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollScene);
});

viewport.addEventListener('pointerleave', stopScrolling);
window.addEventListener('blur', stopScrolling);

viewport.addEventListener('click', (event) => {
  const link = event.target.closest('a.zone');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  objectLink = link;
  const title = link.textContent.trim();
  panel.setAttribute('aria-label', title);
  frame.title = title;
  frame.classList.remove('lista');
  stopScrolling();
  panel.showModal();
  frame.src = link.href;
});

frame.addEventListener('load', () => {
  if (!panel.open) return;
  const doc = frame.contentDocument;
  if (doc) {
    doc.documentElement.classList.add('escena-interior');
    const anchor = doc.getElementById(frame.contentWindow.location.hash.slice(1));
    anchor?.scrollIntoView();
  }
  frame.classList.add('lista');
});

panel.addEventListener('close', () => {
  frame.removeAttribute('src');
  objectLink?.focus({ preventScroll: true });
});

const scene = viewport.querySelector('.scene');
const color = scene.querySelector('.escena-color');
let pointer;

function ocultarColor() {
  pointer = undefined;
  color.classList.remove('revelada', 'expandiendo');
}

function revelarColor() {
  if (!pointer || panel.open) return;
  const { x, y } = pointer;
  const bounds = scene.getBoundingClientRect();
  const target = document.elementFromPoint(x, y);
  if (!target || !scene.contains(target)) {
    color.classList.remove('revelada');
    return;
  }

  const zone = target.closest('.zone');
  let centerX = x - bounds.left;
  let centerY = y - bounds.top;
  let radius = 24;
  if (zone) {
    const area = zone.getBoundingClientRect();
    centerX = area.left + area.width / 2 - bounds.left;
    centerY = area.top + area.height / 2 - bounds.top;
    radius = Math.ceil(Math.hypot(area.width, area.height) / 2) + 12;
  }

  color.classList.toggle('expandiendo', Boolean(zone));
  color.style.setProperty('--revelado', `circle(${radius}px at ${centerX}px ${centerY}px)`);
  color.classList.add('revelada');
}

viewport.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') {
    ocultarColor();
    return;
  }
  pointer = { x: event.clientX, y: event.clientY };
  revelarColor();
});
viewport.addEventListener('scroll', revelarColor, { passive: true });
viewport.addEventListener('pointerleave', ocultarColor);
viewport.addEventListener('click', ocultarColor);
window.addEventListener('blur', ocultarColor);
