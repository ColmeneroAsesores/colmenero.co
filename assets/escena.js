const viewport = document.querySelector('.escena-inicio');
const scene = viewport.querySelector('.scene');

if (!location.hash) {
  viewport.scrollLeft = scene.offsetWidth * 0.53 - viewport.clientWidth / 2;
  viewport.scrollTop = scene.offsetHeight * 0.29 - viewport.clientHeight / 2;
}

let gesture;
let suppressClick = false;

scene.addEventListener('dragstart', (event) => event.preventDefault());

scene.addEventListener('pointerdown', (event) => {
  suppressClick = false;
  if (!event.isPrimary || event.pointerType === 'touch' || event.button !== 0) return;
  gesture = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    left: viewport.scrollLeft,
    top: viewport.scrollTop,
    moved: false,
  };
});

window.addEventListener('pointermove', (event) => {
  if (!gesture || event.pointerId !== gesture.id) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (!gesture.moved && Math.hypot(dx, dy) < 6) return;
  if (!gesture.moved) {
    gesture.moved = true;
    scene.setPointerCapture(event.pointerId);
    scene.classList.add('arrastrando');
  }
  viewport.scrollLeft = gesture.left - dx;
  viewport.scrollTop = gesture.top - dy;
});

function finishGesture(event) {
  if (!gesture || event.pointerId !== gesture.id) return;
  suppressClick = gesture.moved;
  gesture = undefined;
  scene.classList.remove('arrastrando');
}

window.addEventListener('pointerup', finishGesture);
window.addEventListener('pointercancel', finishGesture);
scene.addEventListener('lostpointercapture', finishGesture);

viewport.addEventListener('click', (event) => {
  if (!suppressClick || event.detail === 0) return;
  suppressClick = false;
  event.preventDefault();
  event.stopImmediatePropagation();
}, true);

const panel = document.querySelector('.escena-panel');
const frame = panel.querySelector('iframe');
let objectLink;

viewport.addEventListener('click', (event) => {
  const link = event.target.closest('a.zone');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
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
