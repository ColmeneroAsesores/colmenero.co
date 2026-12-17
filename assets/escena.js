const viewport = document.querySelector('.escena-inicio');

const panel = document.querySelector('.escena-panel');
const frame = panel.querySelector('iframe');
let objectLink;

viewport.addEventListener('click', (event) => {
  const link = event.target.closest('a.zone');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.origin !== location.origin) return;
  event.preventDefault();
  objectLink = link;
  const title = link.textContent.trim();
  panel.setAttribute('aria-label', title);
  frame.title = title;
  frame.classList.remove('lista');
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
  const mask = zone?.dataset.contorno || `circle(24px at ${x - bounds.left}px ${y - bounds.top}px)`;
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
viewport.addEventListener('pointerleave', ocultarColor);
viewport.addEventListener('click', ocultarColor);
window.addEventListener('blur', ocultarColor);
