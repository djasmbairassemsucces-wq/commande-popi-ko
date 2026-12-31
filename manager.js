(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const money = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} ${CONFIG.currency}`;
  const tableLabel = (t) => (/^\d+$/.test(t) ? `Table ${t}` : t);
  const STATUS = { new: 'Nouvelle', preparing: 'En préparation', ready: 'Prête', served: 'Servie', cancelled: 'Annulée' };
  const tables = Array.isArray(CONFIG.tables) ? CONFIG.tables.map(String) : Array.from({ length: CONFIG.tables }, (_, i) => String(i + 1));
  let tab = 'dashboard';
  let filter = 'all';
  let search = '';
  let catFilter = 'all';

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? '' : v);
    });
    children.flat().forEach((c) => c != null && node.append(c));
    return node;
  };
  const minutes = (since) => Math.max(0, Math.floor((Date.now() - since) / 60000));
  const hour = (ts) => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const isToday = (ts) => new Date(ts).toDateString() === new Date().toDateString();

  function toast(message) {
    const t = el('div', { class: 'toast', text: message, role: 'status' });
    document.body.append(t);
    setTimeout(() => t.remove(), 2200);
  }

  // ===== Tableau de bord =====
  function stats() {
    const today = Store.getOrders().filter((o) => isToday(o.createdAt));
    const valid = today.filter((o) => o.status !== 'cancelled');
    const revenue = valid.reduce((s, o) => s + o.total, 0);
    const done = valid.filter((o) => o.status === 'served' || o.status === 'ready');
    const times = done.map((o) => {
      const ready = o.history.find((h) => h.status === 'ready');
      return ready ? (ready.at - o.createdAt) / 60000 : null;
    }).filter((x) => x !== null);
    const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    const dishCount = new Map();
    valid.forEach((o) => o.lines.forEach((l) => dishCount.set(l.name, (dishCount.get(l.name) || 0) + l.qty)));
    const top = [...dishCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const perHour = new Map();
    valid.forEach((o) => { const h = new Date(o.createdAt).getHours(); perHour.set(h, (perHour.get(h) || 0) + 1); });
    return { today, valid, revenue, avg, top, perHour, active: Store.getOrders().filter((o) => ['new', 'preparing', 'ready'].includes(o.status)) };
  }

  function renderDashboard(root) {
    const s = stats();
    const kpi = (label, value) => el('div', { class: 'kpi' }, el('div', { class: 'label', text: label }), el('div', { class: 'value', text: value }));
    root.append(el('section', { class: 'kpis' },
      kpi('Chiffre d’affaires du jour', money(s.revenue)),
      kpi('Commandes du jour', String(s.valid.length)),
      kpi('Panier moyen', s.valid.length ? money(s.revenue / s.valid.length) : '–'),
      kpi('Temps moyen de préparation', s.avg ? `${Math.round(s.avg)} min` : '–'),
    ));

    // Plan des tables
    const grid = el('div', { class: 'tables-grid' });
    tables.forEach((t) => {
      const orders = s.active.filter((o) => o.table === t);
      let cls = '', sub = 'libre';
      if (orders.some((o) => o.status === 'ready')) { cls = 'ready'; sub = 'prête'; }
      else if (orders.some((o) => o.status === 'new')) { cls = 'waiting'; sub = 'nouvelle'; }
      else if (orders.length) { cls = 'busy'; sub = 'en cuisine'; }
      grid.append(el('div', { class: `tcell ${cls}` }, tableLabel(t).replace('Table ', ''), el('small', { text: sub })));
    });

    // Activité par heure
    const hours = [...s.perHour.keys()];
    const from = hours.length ? Math.min(...hours) : 11, to = hours.length ? Math.max(...hours) : 15;
    const max = Math.max(1, ...s.perHour.values());
    const bars = el('div', { class: 'bars' });
    for (let h = from; h <= to; h += 1) {
      const n = s.perHour.get(h) || 0;
      const bar = el('span', { title: `${n} commande${n > 1 ? 's' : ''}` });
      bar.style.height = `${Math.max(2, (n / max) * 100)}%`;
      bars.append(el('div', {}, bar, el('small', { text: `${h}h` })));
    }

    // Commandes en cours
    const live = el('table', {}, el('thead', {}, el('tr', {}, el('th', { text: 'Table' }), el('th', { text: 'Commande' }), el('th', { text: 'Attente' }), el('th', { text: 'Statut' }), el('th', { class: 'num', text: 'Total' }))));
    const body = el('tbody');
    s.active.sort((a, b) => a.createdAt - b.createdAt).forEach((o) => {
      const late = o.status === 'new' && minutes(o.createdAt) >= CONFIG.lateAfterMinutes;
      body.append(el('tr', {},
        el('td', { text: tableLabel(o.table) }),
        el('td', { text: o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ') }),
        el('td', { text: `${minutes(o.createdAt)} min` }),
        el('td', {}, el('span', { class: `chip ${late ? 'late' : o.status}`, text: late ? 'En retard' : STATUS[o.status] })),
        el('td', { class: 'num', text: money(o.total) })));
    });
    if (!s.active.length) body.append(el('tr', {}, el('td', { colspan: '5', class: 'muted', text: 'Aucune commande en cours.' })));
    live.append(body);

    const top = el('ol', { style: 'padding-left:18px' });
    s.top.forEach(([name, qty]) => top.append(el('li', { text: `${name} : ${qty}` })));
    if (!s.top.length) top.append(el('li', { class: 'muted', text: 'Pas encore de ventes aujourd’hui.' }));

    root.append(
      el('div', { class: 'two' }, el('section', { class: 'panel' }, el('h2', { text: 'Commandes en cours' }), live), el('section', { class: 'panel' }, el('h2', { text: 'Plan des tables' }), grid)),
      el('div', { class: 'two' }, el('section', { class: 'panel' }, el('h2', { text: 'Commandes par heure' }), bars), el('section', { class: 'panel' }, el('h2', { text: 'Plats les plus vendus' }), top)),
    );
  }

  // ===== Commandes =====
  function renderOrders(root) {
    const all = Store.getOrders().slice().sort((a, b) => b.createdAt - a.createdAt);
    const filters = [['all', 'Toutes'], ['new', 'Nouvelles'], ['preparing', 'En préparation'], ['ready', 'Prêtes'], ['served', 'Servies'], ['cancelled', 'Annulées']];
    const toolbar = el('div', { class: 'toolbar' }, filters.map(([key, name]) => el('button', { type: 'button', class: `btn ${filter === key ? '' : 'ghost'}`, text: name, onclick: () => { filter = key; render(); } })));
    toolbar.append(el('span', { class: 'spacer', style: 'flex:1' }),
      el('button', { type: 'button', class: 'btn ghost', text: 'Exporter en CSV', onclick: () => exportCsv(all) }),
      el('button', { type: 'button', class: 'btn danger', text: 'Effacer les commandes', onclick: () => { if (confirm('Effacer toutes les commandes, y compris les exemples de démonstration ? Cette action est définitive.')) { Store.clearOrders(); toast('Commandes effacées'); render(); } } }));
    const t = el('table', {}, el('thead', {}, el('tr', {}, ['N°', 'Heure', 'Table', 'Détail', 'Statut', 'Total', ''].map((h, i) => el('th', { class: i === 5 ? 'num' : '', text: h })))));
    const body = el('tbody');
    all.filter((o) => filter === 'all' || o.status === filter).forEach((o) => {
      const actions = el('div', { class: 'row-actions' });
      if (['new', 'preparing', 'ready'].includes(o.status)) actions.append(el('button', { type: 'button', class: 'btn danger', text: 'Annuler', onclick: () => { if (confirm(`Annuler la commande n° ${o.number} ?`)) Store.setStatus(o.id, 'cancelled'); } }));
      body.append(el('tr', {},
        el('td', { text: String(o.number) }), el('td', { text: hour(o.createdAt) }), el('td', { text: tableLabel(o.table) }),
        el('td', {}, o.lines.map((l) => `${l.qty}× ${l.name}`).join(', '), o.note ? el('div', { class: 'muted', text: `Note : ${o.note}` }) : null),
        el('td', {}, el('span', { class: `chip ${o.status}`, text: STATUS[o.status] })),
        el('td', { class: 'num', text: money(o.total) }), el('td', {}, actions)));
    });
    if (!body.children.length) body.append(el('tr', {}, el('td', { colspan: '7', class: 'muted', text: 'Aucune commande.' })));
    t.append(body);
    root.append(el('section', { class: 'panel' }, el('h2', { text: 'Historique des commandes' }), toolbar, t));
  }
  function exportCsv(list) {
    const rows = [['Numero', 'Date', 'Heure', 'Table', 'Statut', 'Detail', 'Total']];
    list.forEach((o) => rows.push([o.number, new Date(o.createdAt).toLocaleDateString('fr-FR'), hour(o.createdAt), o.table, STATUS[o.status], o.lines.map((l) => `${l.qty} x ${l.name}`).join(' | '), o.total]));
    // Une cellule qui commence par = + - @ serait interprétée comme une formule par Excel : on la neutralise.
    const safe = (c) => { const t = String(c); return /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; };
    const csv = rows.map((r) => r.map((c) => `"${safe(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = el('a', { href: url, download: `commandes-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  // ===== Carte et photos =====
  function resizeImage(file, size = 480) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/') || file.size > 12 * 1024 * 1024) { reject(new Error('type')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('lecture'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('image'));
        img.onload = () => {
          const side = Math.min(img.width, img.height);
          const canvas = el('canvas', { width: size, height: size });
          canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function thumb(item, photos) {
    const box = el('div', { class: 'thumb' });
    if (photos[item.id]) box.append(el('img', { src: photos[item.id], alt: '' }));
    else if (typeof illustrer === 'function' && illustrer(item.id)) box.innerHTML = illustrer(item.id);
    else box.append(el('span', { class: 'muted', text: 'Pas de photo' }));
    if (!photos[item.id]) FolderPhotos.apply(box, item);
    return box;
  }
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plat';

  function openEditor(item) {
    const menu = Store.getMenu();
    const photos = Store.getPhotos();
    const isNew = !item;
    const draft = item ? { ...item } : { id: '', category: menu.categories[0].id, name: '', description: '', price: 0, available: true };
    let photoData = item ? photos[item.id] : null;
    let photoChanged = false;
    const modal = $('modal');

    const name = el('input', { type: 'text', value: draft.name, maxlength: '60' });
    const price = el('input', { type: 'number', min: '0', step: '100', value: String(draft.price) });
    const desc = el('textarea', { maxlength: '160' }); desc.value = draft.description || '';
    const cat = el('select', {}, menu.categories.map((c) => el('option', { value: c.id, text: c.name, selected: c.id === draft.category })));
    const avail = el('input', { type: 'checkbox', checked: draft.available !== false });
    const preview = el('div', { class: 'thumb' });
    const showPreview = () => { preview.replaceChildren(); if (photoData) preview.append(el('img', { src: photoData, alt: '' })); else if (item && typeof illustrer === 'function' && illustrer(item.id)) preview.innerHTML = illustrer(item.id); else preview.append(el('span', { class: 'muted', text: 'Pas de photo' })); if (!photoData && item) FolderPhotos.apply(preview, item); };
    showPreview();
    const file = el('input', { type: 'file', accept: 'image/*', hidden: true });
    file.addEventListener('change', async () => {
      const f = file.files[0]; if (!f) return;
      try { photoData = await resizeImage(f); photoChanged = true; showPreview(); } catch { file.value = ''; toast('Fichier refusé : choisissez une image de moins de 12 Mo.'); }
    });
    const error = el('p', { class: 'hint', style: 'color:#ff9d8c', role: 'alert' });

    const form = el('div', { class: 'modal-box' },
      el('h2', { text: isNew ? 'Nouveau plat' : 'Modifier le plat' }),
      el('div', { class: 'field' }, el('label', { text: 'Nom' }), name),
      el('div', { class: 'field' }, el('label', { text: 'Description (facultatif)' }), desc),
      el('div', { class: 'field' }, el('label', { text: `Prix (${CONFIG.currency})` }), price),
      el('div', { class: 'field' }, el('label', { text: 'Catégorie' }), cat),
      el('div', { class: 'field' }, el('label', {}, avail, ' Disponible à la commande')),
      el('div', { class: 'field' }, el('label', { text: 'Photo' }),
        el('div', { class: 'photo-edit' }, preview, el('div', { class: 'col' },
          el('button', { type: 'button', class: 'btn ghost', text: 'Choisir une photo', onclick: () => file.click() }),
          el('button', { type: 'button', class: 'btn ghost', text: 'Retirer la photo', onclick: () => { photoData = null; photoChanged = true; showPreview(); } }),
          file)),
        el('p', { class: 'hint', text: 'La photo est recadrée en carré automatiquement. Sans photo, une illustration ou rien n’est affiché.' })),
      error,
      el('div', { class: 'modal-actions' },
        el('button', { type: 'button', class: 'btn ghost', text: 'Annuler', onclick: () => { modal.hidden = true; } }),
        el('button', { type: 'button', class: 'btn', text: 'Enregistrer', onclick: () => {
          const n = name.value.trim(); const p = Number(price.value);
          if (!n) { error.textContent = 'Le nom est obligatoire.'; return; }
          if (!Number.isFinite(p) || p < 0 || p > 1000000) { error.textContent = 'Le prix doit être un nombre entre 0 et 1 000 000.'; return; }
          const m = Store.getMenu();
          const target = isNew ? { id: '' } : m.items.find((x) => x.id === item.id);
          let id = target.id;
          if (isNew) { id = slug(n); let k = 2; while (m.items.some((x) => x.id === id)) { id = `${slug(n)}-${k}`; k += 1; } m.items.push(Object.assign(target, { id })); }
          Object.assign(target, { name: n, description: desc.value.trim(), price: Math.round(p), category: cat.value, available: avail.checked });
          if (!Store.saveMenu(m)) { error.textContent = 'Enregistrement impossible (espace de stockage plein).'; return; }
          if (photoChanged && !Store.setPhoto(id, photoData)) { toast('Photo trop lourde pour le stockage du navigateur.'); }
          modal.hidden = true; toast('Plat enregistré'); render();
        } })));
    modal.replaceChildren(form); modal.hidden = false;
    name.focus();
  }

  function renderMenu(root) {
    const menu = Store.getMenu(); const photos = Store.getPhotos();
    const search_ = el('input', { type: 'search', placeholder: 'Rechercher un plat…', value: search, oninput: (e) => { search = e.target.value; render(true); } });
    const cats = el('select', { onchange: (e) => { catFilter = e.target.value; render(); } }, el('option', { value: 'all', text: 'Toutes les catégories' }), menu.categories.map((c) => el('option', { value: c.id, text: c.name, selected: c.id === catFilter })));
    const toolbar = el('div', { class: 'toolbar' }, search_, cats,
      el('button', { type: 'button', class: 'btn', text: 'Ajouter un plat', onclick: () => openEditor(null) }),
      el('button', { type: 'button', class: 'btn ghost', text: 'Restaurer la carte d’origine', onclick: () => { if (confirm('Restaurer la carte et les photos d’origine ? Vos modifications seront perdues.')) { Store.resetMenu(); toast('Carte restaurée'); render(); } } }));
    const list = el('div', { class: 'menu-list' });
    menu.categories.forEach((c) => {
      if (catFilter !== 'all' && c.id !== catFilter) return;
      const items = menu.items.filter((it) => it.category === c.id && it.name.toLowerCase().includes(search.toLowerCase()));
      if (!items.length) return;
      list.append(el('h3', { class: 'cat-title', text: c.name }));
      items.forEach((it) => list.append(el('div', { class: `item ${it.available === false ? 'off' : ''}` },
        thumb(it, photos),
        el('div', {}, el('h3', { text: it.name }), el('div', { class: 'meta', text: `${money(it.price)}${it.available === false ? ' · indisponible' : ''}` })),
        el('div', { class: 'row-actions' },
          el('button', { type: 'button', class: 'btn ghost', text: it.available === false ? 'Remettre' : 'Rupture', onclick: () => { const m = Store.getMenu(); const t = m.items.find((x) => x.id === it.id); t.available = t.available === false; Store.saveMenu(m); render(); } }),
          el('button', { type: 'button', class: 'btn', text: 'Modifier', onclick: () => openEditor(it) })))));
    });
    root.append(el('section', { class: 'panel' }, el('h2', { text: 'Carte et photos' }), toolbar, list));
  }

  // ===== Tables et QR codes =====
  function renderTables(root) {
    const base = new URL('..', location.href).href;
    root.append(el('section', { class: 'panel' }, el('h2', { text: 'Tables et QR codes' }),
      el('p', { class: 'muted', text: `Le restaurant a ${tables.length} tables. Pour en ajouter, modifiez « tables » dans js/config.js, puis ouvrez la page des QR codes.` }),
      el('p', { style: 'margin:10px 0' }, 'Adresse de la carte : ', el('code', { text: base })),
      el('a', { class: 'btn', href: '../qr.html', target: '_blank', rel: 'noopener', style: 'text-decoration:none;display:inline-block', text: 'Ouvrir la page des QR codes' })));
  }

  // ===== Boucle d'affichage =====
  function render(keepFocus) {
    const view = $('view');
    const focused = keepFocus && document.activeElement && document.activeElement.type === 'search';
    const pos = focused ? document.activeElement.selectionStart : 0;
    view.replaceChildren();
    document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    ({ dashboard: renderDashboard, orders: renderOrders, menu: renderMenu, tables: renderTables })[tab](view);
    if (focused) { const s = view.querySelector('input[type=search]'); if (s) { s.focus(); s.setSelectionRange(pos, pos); } }
  }
  document.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
  let unlocked = false;
  Store.onChange((what) => { if (!unlocked || !$('modal').hidden) return; if (what === 'orders' || tab === 'menu') render(true); });
  setInterval(() => { if (unlocked && $('modal').hidden && tab === 'dashboard') render(); }, 30000);

  requirePin('manager', CONFIG.managerPin, () => {
    unlocked = true;
    if (!Store.getOrders().length && !localStorage.getItem('pc:seeded')) { Store.seedDemo(); localStorage.setItem('pc:seeded', '1'); }
    render();
  });
})();
