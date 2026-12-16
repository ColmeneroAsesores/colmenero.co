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
