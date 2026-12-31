/* Données partagées entre les appareils : API /api/* (_worker.js) reliée à la base Cloudflare D1. */
const Store = (() => {
  'use strict';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* cache plein */ } };
  const root = new URL('../', document.currentScript.src).href;
  const listeners = new Set();
  const notify = (what) => listeners.forEach((fn) => fn(what));
  let pin = sessionStorage.getItem('pc:pin') || '';
  let menu = read('pc:menu2', null), photos = {}, orders = read('pc:orders2', []), mine = read('pc:mine', []);
  let menuSeen = '', menuAt = 0;

  async function api(path, method = 'GET', body) {
    const res = await fetch(`${root}api/${path}`, { method, body: body && JSON.stringify(body), headers: pin ? { 'x-pin': pin } : {} });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }
  function setOrders(list) {
    if (JSON.stringify(list) === JSON.stringify(orders)) return;
    orders = list; if (!pin) write('pc:orders2', list); notify('orders');
  }
  async function refresh(force) {
    try {
      if (force || Date.now() - menuAt > 30000) {
        const data = await api('menu'), text = JSON.stringify(data);
        menuAt = Date.now();
        if (text !== menuSeen) { menuSeen = text; menu = data.menu; photos = data.photos; write('pc:menu2', menu); notify('menu'); }
      }
      if (pin || mine.length) setOrders(await api(`orders?ids=${mine.join(',')}`));
    } catch (e) { console.warn('Connexion au serveur impossible', e); }
  }
  // Envoi d'une modification ; en cas d'échec, on prévient et on recharge l'état réel.
  const send = (path, method, body) => api(path, method, body)
    .catch(() => alert('Enregistrement impossible. Vérifiez la connexion.'))
    .then(() => refresh(true));

  setTimeout(() => refresh(true), 0);
  setInterval(() => { if (!document.hidden) refresh(); }, 4000);

  return {
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    async login(role, code) {
      pin = code;
      try {
        const res = await api('login');
        if (role === 'manager' && res.role !== 'manager') throw new Error('bad-pin');
        sessionStorage.setItem('pc:pin', code); await refresh(true); return '';
      } catch (e) { pin = ''; return e.message; }
    },
    getMenu: () => JSON.parse(JSON.stringify(menu || DEFAULT_MENU)),
    getPhotos: () => ({ ...photos }),
    getOrders: () => JSON.parse(JSON.stringify(orders)),
    saveMenu(m) { menu = m; send('menu', 'PUT', { menu: m }); return true; },
    resetMenu() { menu = null; photos = {}; send('menu', 'DELETE'); },
    setPhoto(id, data) { if (data) photos[id] = data; else delete photos[id]; send('photo', 'PUT', { id, data }); return true; },
    async addOrder(input) {
      const order = await api('orders', 'POST', input);
      mine = [...mine, order.id].slice(-10); write('pc:mine', mine);
      setOrders([...orders, order]);
      return order;
    },
    setStatus(id, status) { send('status', 'POST', { id, status }); return true; },
    clearOrders() { orders = []; send('orders', 'DELETE'); },
    seedDemo() { /* pas de fausses commandes dans la vraie base */ },
  };
})();
