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
  color.classList.remove('revelada');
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
  let mask = `circle(44px at ${x - bounds.left}px ${y - bounds.top}px)`;
  if (zone) {
    const area = zone.getBoundingClientRect();
    mask = `inset(${area.top - bounds.top}px ${bounds.right - area.right}px ${bounds.bottom - area.bottom}px ${area.left - bounds.left}px round 12px)`;
  }
  color.style.setProperty('--revelado', mask);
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
