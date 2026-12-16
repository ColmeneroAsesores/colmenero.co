const obras = {
  oleos: [{}, {}, {}],
  esculturas: [{}, {}, {}],
};

document.querySelectorAll('[data-gallery]').forEach((section) => {
  const piezas = obras[section.dataset.gallery];
  const tipo = section.dataset.gallery === 'oleos' ? 'Óleo' : 'Escultura';
  const image = section.querySelector('img');
  const sample = section.querySelector('.gallery-sample');
  const caption = section.querySelector('[role="status"]');
  const next = section.querySelector('button');
  let index = 0;

  function mostrarPieza() {
    const { src, alt } = piezas[index];
    image.hidden = !src;
    sample.hidden = Boolean(src);
    if (src) {
      image.alt = alt;
      image.src = src;
    } else {
      image.removeAttribute('src');
      sample.dataset.sample = index % 3;
    }

    const nombre = src ? alt : `${tipo} provisional`;
    caption.textContent = `${nombre} · ${index + 1} de ${piezas.length}`;
  }

  next.hidden = piezas.length < 2;
  next.addEventListener('click', () => {
    index = (index + 1) % piezas.length;
    mostrarPieza();
  });
  mostrarPieza();
});

if (['#oleos', '#esculturas'].includes(location.hash)) {
  document.querySelector('#galeria').scrollIntoView();
}
