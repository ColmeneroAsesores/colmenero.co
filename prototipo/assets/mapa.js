const positionKey = "colmenero-prototipo:mapa";

document.addEventListener("click", event => {
  const link = event.target.closest("a.zone");
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  try {
    sessionStorage.setItem(positionKey, JSON.stringify({
      id: link.id,
      target: new URL(link.href).pathname,
      y: window.scrollY,
      width: window.innerWidth
    }));
  } catch {
    // Los enlaces y sus anclas siguen disponibles sin almacenamiento.
  }
});

try {
  const position = JSON.parse(sessionStorage.getItem(positionKey));
  const back = document.querySelector("[data-map-return]");
  if (position && back && position.target === location.pathname) {
    back.hash = position.id;
  }
  if (position && !back && location.hash === "#" + position.id) {
    const zone = document.getElementById(position.id);
    if (zone) {
      window.addEventListener("pageshow", () => requestAnimationFrame(() => {
        if (window.innerWidth === position.width) window.scrollTo(0, position.y);
        zone.focus({preventScroll:true});
        sessionStorage.removeItem(positionKey);
      }), {once:true});
    }
  }
} catch {
  // El navegador usa el fragmento para regresar a la zona.
}
