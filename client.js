(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const money = (n) => `${n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} ${CONFIG.currency}`;
  const tableLabel = (t) => (/^\d+$/.test(t) ? `Table ${t}` : t);
  const tables = Array.isArray(CONFIG.tables) ? CONFIG.tables.map(String) : Array.from({ length: CONFIG.tables }, (_, i) => String(i + 1));

  const mem = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(`client:${key}`)) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(`client:${key}`, JSON.stringify(value)); } catch { /* stockage indisponible */ } },
  };

  let menu = Store.getMenu();
  let photos = Store.getPhotos();
  let table = '';
  let cart = {};
  let trackedId = mem.get('tracked', '');

  document.title = `Commander à table | ${CONFIG.restaurantName}`;
  $('restaurantName').textContent = CONFIG.restaurantName;

  // ----- Table : lue dans le QR code (?table=5), sinon choisie par le client -----
  // Seules les tables déclarées dans la configuration sont acceptées : une adresse trafiquée ne crée pas de table.
  function readTable() {
    const fromUrl = (new URLSearchParams(location.search).get('table') || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 24);
    if (tables.includes(fromUrl)) { mem.set('table', fromUrl); return fromUrl; }
    const saved = mem.get('table', '');
    return tables.includes(saved) ? saved : '';
  }
  function renderTable() { $('tableButton').textContent = table ? `${tableLabel(table)} · changer` : 'Choisir la table'; }
  function pickTable(value) { table = value; mem.set('table', table); $('tablePicker').hidden = true; renderTable(); }
  tables.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t; b.addEventListener('click', () => pickTable(t));
    $('tableGrid').appendChild(b);
  });
  $('tableButton').addEventListener('click', () => { $('tablePicker').hidden = false; });
  table = readTable();
  renderTable();
  $('tablePicker').hidden = Boolean(table);

  // ----- Carte -----
  const byId = () => new Map(menu.items.map((it) => [it.id, it]));
  function renderMedia(box, item) {
    box.replaceChildren();
    if (photos[item.id]) {
      const img = new Image();
      img.src = photos[item.id]; img.alt = ''; img.decoding = 'async';
      box.appendChild(img);
    } else if (typeof illustrer === 'function' && illustrer(item.id)) {
      box.innerHTML = illustrer(item.id);
    } else {
      box.hidden = true;   // pas de photo ni d'illustration : pas de bloc vide
    }
    if (!photos[item.id]) FolderPhotos.apply(box, item);   // photo du dossier images/plats
  }
  function stepper(id, qty) {
    const el = document.createElement('div');
    el.className = 'stepper';
    const make = (step, text, label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.step = String(step); b.dataset.id = id; b.textContent = text; b.setAttribute('aria-label', label);
      return b;
    };
    const count = document.createElement('span');
    count.textContent = String(qty);
    el.append(make(-1, '−', 'Retirer un'), count, make(1, '+', 'Ajouter un'));
    return el;
  }
  function renderControl(id) {
    const slot = document.querySelector(`.dish[data-id="${id}"] .control`);
    if (!slot) return;
    const qty = cart[id] || 0;
    slot.replaceChildren();
    if (qty) { slot.appendChild(stepper(id, qty)); return; }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'add'; b.textContent = 'Ajouter'; b.dataset.step = '1'; b.dataset.id = id;
    slot.appendChild(b);
  }
  function renderMenu() {
    $('menu').replaceChildren(); $('tabs').replaceChildren();
    menu.categories.forEach((cat) => {
      const items = menu.items.filter((it) => it.category === cat.id && it.available !== false);
      if (!items.length) return;   // catégorie vide : on ne l'affiche pas
      const section = document.createElement('section');
      section.className = 'category'; section.id = `cat-${cat.id}`;
      section.innerHTML = '<h2></h2><p class="note"></p><div class="dishes"></div>';
      section.querySelector('h2').textContent = cat.name;
      const note = section.querySelector('.note');
      if (cat.note) note.textContent = cat.note; else note.remove();
      const grid = section.querySelector('.dishes');
      items.forEach((it) => {
        const card = document.createElement('article');
        card.className = 'dish'; card.dataset.id = it.id;
        card.innerHTML = '<div class="photo"></div><div class="dish-body"><h3></h3><p class="description"></p><p class="price"></p><div class="control"></div></div>';
        renderMedia(card.querySelector('.photo'), it);
        card.querySelector('h3').textContent = it.name;
        const desc = card.querySelector('.description');
        if (it.description) desc.textContent = it.description; else desc.remove();
        const price = card.querySelector('.price');
        if (it.oldPrice) { const s = document.createElement('s'); s.textContent = money(it.oldPrice); price.appendChild(s); }
        price.appendChild(document.createTextNode(money(it.price)));
        grid.appendChild(card);
      });
      $('menu').appendChild(section);
      const tab = document.createElement('a');
      tab.href = `#cat-${cat.id}`; tab.textContent = cat.short || cat.name; tab.dataset.cat = cat.id;
      $('tabs').appendChild(tab);
    });
    menu.items.forEach((it) => renderControl(it.id));
  }

  // ----- Panier -----
  function cleanCart() {
    const ids = byId();
    Object.keys(cart).forEach((id) => { const it = ids.get(id); if (!it || it.available === false) delete cart[id]; });
  }
  function totals() {
    const ids = byId();
    let count = 0, amount = 0;
    Object.entries(cart).forEach(([id, qty]) => { count += qty; amount += qty * ids.get(id).price; });
    return { count, amount };
  }
  function renderCart() {
    const { count, amount } = totals();
    $('cartBar').hidden = !(count > 0 && $('sheet').hidden);
    $('cartBar').textContent = `Ma commande (${count}) · ${money(amount)}`;
    const lines = $('cartLines');
    lines.replaceChildren();
    $('orderForm').hidden = count === 0;
    if (count === 0) { lines.innerHTML = '<p class="empty">Votre commande est vide.</p>'; return; }
    menu.items.forEach((it) => {
      const qty = cart[it.id];
      if (!qty) return;
      const line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<b></b><span class="subtotal"></span><span class="unit"></span>';
      line.querySelector('b').textContent = it.name;
      line.querySelector('.subtotal').textContent = money(qty * it.price);
      line.querySelector('.unit').textContent = `${money(it.price)} l’unité`;
      line.insertBefore(stepper(it.id, qty), line.querySelector('.unit'));
      lines.appendChild(line);
    });
    const total = document.createElement('div');
    total.className = 'total';
    total.innerHTML = `<span>Total</span><span>${money(amount)}</span>`;
    lines.appendChild(total);
  }
  function change(id, step) {
    const qty = Math.max(0, (cart[id] || 0) + step);
    if (qty) cart[id] = qty; else delete cart[id];
    renderControl(id); renderCart();
  }
  function openSheet() { $('sheet').hidden = false; $('cartBar').hidden = true; document.body.classList.add('locked'); }
  function closeSheet() { $('sheet').hidden = true; document.body.classList.remove('locked'); renderCart(); }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (btn) change(btn.dataset.id, Number(btn.dataset.step));
  });
  $('cartBar').addEventListener('click', openSheet);
  $('sheetClose').addEventListener('click', closeSheet);
  $('sheetBackdrop').addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });

  // ----- Envoi en cuisine + suivi -----
  const MESSAGES = {
    empty: 'Ces plats ne sont plus disponibles. Merci de refaire votre choix.',
    'too-fast': 'Votre commande vient d’être envoyée. Patientez un instant avant d’en envoyer une autre.',
    table: 'Choisissez d’abord votre table.',
  };
  $('orderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const note = $('formNote'), button = $('orderForm').querySelector('.submit');
    note.textContent = '';
    if (!table) { closeSheet(); $('tablePicker').hidden = false; return; }
    cleanCart();
    const lines = Object.entries(cart).map(([id, qty]) => ({ id, qty }));
    if (!lines.length) { renderCart(); return; }
    if (button.disabled) return;
    button.disabled = true;   // évite les envois en double
    let order;
    try {
      order = await Store.addOrder({ table, lines, customer: $('customerName').value, note: $('orderNote').value });
    } catch (err) {
      note.textContent = MESSAGES[err.message] || 'La commande n’a pas pu être envoyée. Réessayez.';
      return;
    } finally { button.disabled = false; }
    trackedId = order.id; mem.set('tracked', trackedId);
    dismissed = ''; mem.set('dismissed', '');
    cart = {}; menu.items.forEach((it) => renderControl(it.id));
    $('orderNote').value = '';
    closeSheet(); renderTracking();
  });

  const STEPS = [['new', 'Commande reçue'], ['preparing', 'En préparation'], ['ready', 'Prête']];
  let dismissed = mem.get('dismissed', '');   // « idCommande:statut » quand le client a fermé le suivi
  function renderTracking() {
    const order = Store.getOrders().find((o) => o.id === trackedId);
    const box = $('tracking');
    if (!order || order.status === 'served') { box.hidden = true; trackedId = ''; mem.set('tracked', ''); return; }
    const important = order.status === 'ready' || order.status === 'cancelled';
    if (dismissed === `${order.id}:${order.status}` || (dismissed.startsWith(`${order.id}:`) && !important)) { box.hidden = true; return; }
    box.hidden = false;
    $('trackingTable').textContent = `${tableLabel(order.table)} · commande n° ${order.number}`;
    if (order.status === 'cancelled') {
      $('trackingTitle').textContent = 'Commande annulée';
      $('trackingSteps').replaceChildren();
      $('trackingText').textContent = 'Merci de vous adresser à un serveur.';
    } else {
      $('trackingTitle').textContent = order.status === 'ready' ? 'Votre commande est prête' : 'Commande envoyée';
      const index = STEPS.findIndex(([s]) => s === order.status);
      $('trackingSteps').replaceChildren(...STEPS.map(([, label], i) => {
        const li = document.createElement('li');
        li.className = i < index ? 'done' : i === index ? 'current' : '';
        const dot = document.createElement('span'); dot.className = 'dot'; dot.textContent = i < index ? '✓' : String(i + 1);
        const text = document.createElement('span'); text.textContent = label;
        li.append(dot, text);
        return li;
      }));
      $('trackingText').textContent = order.status === 'ready' ? 'Un serveur arrive à votre table.' : 'Nous nous en occupons, merci de patienter.';
    }
  }
  $('newOrder').addEventListener('click', () => {
    const o = Store.getOrders().find((x) => x.id === trackedId);
    if (o) { dismissed = `${o.id}:${o.status}`; mem.set('dismissed', dismissed); }
    $('tracking').hidden = true;
  });

  // ----- Onglet actif pendant le défilement -----
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      let active = '';
      document.querySelectorAll('.category').forEach((s) => { if (s.getBoundingClientRect().top <= 130) active = s.id.replace('cat-', ''); });
      $('tabs').querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.dataset.cat === active));
    });
  }, { passive: true });

  // ----- Mises à jour en direct (carte modifiée par le gérant, statut changé par la cuisine) -----
  Store.onChange((what) => {
    if (what === 'menu') { menu = Store.getMenu(); photos = Store.getPhotos(); cleanCart(); renderMenu(); renderCart(); }
    if (what === 'orders') renderTracking();
  });

  renderMenu();
  renderCart();
  renderTracking();
})();
