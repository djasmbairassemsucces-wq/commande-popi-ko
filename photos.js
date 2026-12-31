/*
 * Photos déposées dans images/plats : le fichier porte le nom du plat, en minuscules, sans accents,
 * avec des tirets (« Demi-poulet frit » -> demi-poulet-frit.jpg). Liste : images/plats/NOMS-DES-PHOTOS.txt
 */
const FolderPhotos = (() => {
  'use strict';

  const DIR = new URL('../images/plats/', document.currentScript.src).href;
  const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'JPG'];
  const cache = new Map();

  const slug = (name) => name.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const load = (url) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve('');
    img.src = url;
  });

  async function search(base) {
    for (const ext of EXTENSIONS) {
      const url = await load(`${DIR}${base}.${ext}`);
      if (url) return url;
    }
    return '';
  }

  // Remplace le contenu du cadre par la photo du dossier, si elle existe.
  function apply(box, item) {
    const base = slug(item.name);
    if (!base) return;
    if (!cache.has(base)) cache.set(base, search(base));
    cache.get(base).then((url) => {
      if (!url) return;
      const img = new Image();
      img.src = url; img.alt = '';
      box.replaceChildren(img);
      box.hidden = false;
    });
  }

  return { apply, slug };
})();
