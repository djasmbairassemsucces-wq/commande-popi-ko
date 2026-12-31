// Serveur de l’application (Cloudflare Worker + base D1, liaison « DB »).
// Carte par défaut. Une fois la démo lancée, les modifications faites dans l'espace gérant sont
// enregistrées dans le navigateur et remplacent cette liste. Les prix sont à vérifier avec le restaurant.
const DEFAULT_MENU = {
  "categories": [
    {
      "id": "poulet",
      "name": "Poulet et accompagnements",
      "short": "Poulet",
      "note": ""
    },
    {
      "id": "burgers",
      "name": "Burgers et wraps",
      "short": "Burgers et wraps",
      "note": ""
    },
    {
      "id": "pizzas",
      "name": "Pizzas",
      "short": "Pizzas",
      "note": ""
    },
    {
      "id": "eco",
      "name": "Menus économiques",
      "short": "Menus éco",
      "note": ""
    },
    {
      "id": "partager",
      "name": "Menus à partager",
      "short": "À partager",
      "note": ""
    },
    {
      "id": "anniv",
      "name": "Menu anniversaire",
      "short": "Anniversaire",
      "note": "Sur réservation"
    }
  ],
  "items": [
    {
      "id": "p1",
      "category": "poulet",
      "name": "Demi-poulet frit",
      "description": "",
      "price": 5500,
      "available": true
    },
    {
      "id": "p2",
      "category": "poulet",
      "name": "Poulet entier frit",
      "description": "",
      "price": 11000,
      "available": true
    },
    {
      "id": "p3",
      "category": "poulet",
      "name": "Demi-poulet rôti à l’Orléanaise",
      "description": "",
      "price": 5500,
      "available": true
    },
    {
      "id": "p4",
      "category": "poulet",
      "name": "Poulet entier rôti à l’Orléanaise",
      "description": "",
      "price": 11000,
      "available": true
    },
    {
      "id": "p5",
      "category": "poulet",
      "name": "Poulet frit coréen",
      "description": "Sauce sucrée-piquante",
      "price": 5500,
      "available": true
    },
    {
      "id": "p6",
      "category": "poulet",
      "name": "Poulet frit au fromage doré",
      "description": "",
      "price": 5500,
      "available": true
    },
    {
      "id": "p7",
      "category": "poulet",
      "name": "Cuisse de poulet frit",
      "description": "",
      "price": 3500,
      "available": true
    },
    {
      "id": "p8",
      "category": "poulet",
      "name": "Cuisse de poulet au miel",
      "description": "",
      "price": 3500,
      "available": true
    },
    {
      "id": "p9",
      "category": "poulet",
      "name": "Ailes de poulet frit",
      "description": "",
      "price": 3000,
      "available": true
    },
    {
      "id": "p10",
      "category": "poulet",
      "name": "Ailes de poulet grillées à l’Orléanaise",
      "description": "",
      "price": 3000,
      "available": true
    },
    {
      "id": "p11",
      "category": "poulet",
      "name": "Boules de fromage croustillantes",
      "description": "3 pièces",
      "price": 1500,
      "available": true
    },
    {
      "id": "p12",
      "category": "poulet",
      "name": "Bâtonnet de filet de poulet XXL",
      "description": "",
      "price": 1500,
      "available": true
    },
    {
      "id": "p13",
      "category": "poulet",
      "name": "Nuggets POPI",
      "description": "6 pièces",
      "price": 2000,
      "available": true
    },
    {
      "id": "p14",
      "category": "poulet",
      "name": "Popcorn de poulet",
      "description": "",
      "price": 2000,
      "available": true
    },
    {
      "id": "p15",
      "category": "poulet",
      "name": "Riz sauté",
      "description": "",
      "price": 1000,
      "available": true
    },
    {
      "id": "p16",
      "category": "poulet",
      "name": "Frites",
      "description": "",
      "price": 1000,
      "available": true
    },
    {
      "id": "p17",
      "category": "poulet",
      "name": "Cola",
      "description": "",
      "price": 1000,
      "available": true
    },
    {
      "id": "b1",
      "category": "burgers",
      "name": "Burger signature au poulet frit",
      "description": "",
      "price": 3000,
      "available": true
    },
    {
      "id": "b2",
      "category": "burgers",
      "name": "Burger au poulet grillé",
      "description": "",
      "price": 3500,
      "available": true
    },
    {
      "id": "b3",
      "category": "burgers",
      "name": "Double Mega Burger au poulet frit",
      "description": "",
      "price": 5000,
      "available": true
    },
    {
      "id": "b4",
      "category": "burgers",
      "name": "Burger au bœuf",
      "description": "",
      "price": 3000,
      "available": true
    },
    {
      "id": "b5",
      "category": "burgers",
      "name": "Cheeseburger au bœuf",
      "description": "",
      "price": 3500,
      "available": true
    },
    {
      "id": "b6",
      "category": "burgers",
      "name": "Double Cheeseburger au bœuf",
      "description": "",
      "price": 5000,
      "available": true
    },
    {
      "id": "b7",
      "category": "burgers",
      "name": "Shawarma au poulet",
      "description": "",
      "price": 2500,
      "available": true
    },
    {
      "id": "b8",
      "category": "burgers",
      "name": "Shawarma mexicain au poulet",
      "description": "",
      "price": 2500,
      "available": true
    },
    {
      "id": "b9",
      "category": "burgers",
      "name": "Shawarma au bœuf juteux",
      "description": "",
      "price": 2500,
      "available": true
    },
    {
      "id": "z1",
      "category": "pizzas",
      "name": "Pizza classique à la viande",
      "description": "",
      "price": 5500,
      "available": true
    },
    {
      "id": "z2",
      "category": "pizzas",
      "name": "Pizza au poulet",
      "description": "",
      "price": 6000,
      "available": true
    },
    {
      "id": "z3",
      "category": "pizzas",
      "name": "Pizza au poulet frit",
      "description": "",
      "price": 6500,
      "available": true
    },
    {
      "id": "z4",
      "category": "pizzas",
      "name": "Pizza aux fruits de mer",
      "description": "",
      "price": 7500,
      "available": true
    },
    {
      "id": "z5",
      "category": "pizzas",
      "name": "Pizza Suprême poulet et fruits de mer",
      "description": "",
      "price": 9000,
      "available": true
    },
    {
      "id": "ma",
      "category": "eco",
      "name": "Menu A",
      "description": "Burger signature au poulet frit, frites, Coca-Cola",
      "price": 5000,
      "available": true
    },
    {
      "id": "mb",
      "category": "eco",
      "name": "Menu B",
      "description": "Ailes de poulet frites, riz sauté, Coca-Cola",
      "price": 5000,
      "available": true
    },
    {
      "id": "mc",
      "category": "eco",
      "name": "Menu C",
      "description": "Shawarma au poulet, frites, popcorn de poulet",
      "price": 5500,
      "available": true
    },
    {
      "id": "md",
      "category": "eco",
      "name": "Menu D",
      "description": "Cuisse de poulet frite, frites, nuggets POPI",
      "price": 6500,
      "available": true
    },
    {
      "id": "me",
      "category": "eco",
      "name": "Menu E",
      "description": "Demi-poulet frit, frites, Coca-Cola",
      "price": 7500,
      "available": true
    },
    {
      "id": "m2a",
      "category": "partager",
      "name": "Menu 2A",
      "description": "2 burgers signature au poulet frit, cuisse de poulet frit, frites, Coca-Cola",
      "price": 12500,
      "available": true
    },
    {
      "id": "m2b",
      "category": "partager",
      "name": "Menu 2B",
      "description": "Demi-poulet frit, burger signature au poulet frit, shawarma au poulet, popcorn de poulet, frites",
      "price": 14000,
      "available": true
    },
    {
      "id": "m2c",
      "category": "partager",
      "name": "Menu 2C",
      "description": "Pizza classique à la viande, ailes de poulet frites, demi-poulet frit, nuggets POPI",
      "price": 13500,
      "available": true
    },
    {
      "id": "an1",
      "category": "anniv",
      "name": "Menu anniversaire",
      "description": "Décoration d’anniversaire offerte, gâteau, poulet, pizza, frites et boissons. À réserver à l’avance.",
      "price": 68000,
      "available": true,
      "oldPrice": 75500
    }
  ]
};

const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const NEXT = { new: ['preparing', 'cancelled'], preparing: ['ready', 'cancelled'], ready: ['served', 'cancelled'], served: [], cancelled: [] };
let ready;

async function api(req, env, url) {
  const db = env.BASE || env.DB, path = url.pathname.slice(5), method = req.method;
  if (!db) return json({ error: 'no-db' }, 500);
  ready ||= await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS pc_kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS pc_orders (id TEXT PRIMARY KEY, tbl TEXT, created INTEGER, data TEXT NOT NULL)'),
  ]);
  const get = async (k) => JSON.parse((await db.prepare('SELECT v FROM pc_kv WHERE k=?').bind(k).first())?.v ?? 'null');
  const put = (k, v) => db.prepare('INSERT OR REPLACE INTO pc_kv VALUES (?,?)').bind(k, JSON.stringify(v)).run();
  const body = ['POST', 'PUT'].includes(method) ? await req.json().catch(() => ({})) : {};

  // Rôle d'après le code, avec blocage de 30 s après 5 erreurs par adresse IP.
  let role = '';
  const pin = req.headers.get('x-pin');
  if (pin) {
    const key = 'fail:' + (req.headers.get('cf-connecting-ip') || '?');
    const f = (await get(key)) || { n: 0, until: 0 };
    if (f.until > Date.now()) return json({ error: 'locked' }, 429);
    if (env.MANAGER_PIN && pin === env.MANAGER_PIN) role = 'manager';
    else if (env.KITCHEN_PIN && pin === env.KITCHEN_PIN) role = 'kitchen';
    else {
      f.n += 1; if (f.n >= 5) { f.n = 0; f.until = Date.now() + 30000; }
      await put(key, f); return json({ error: 'bad-pin' }, 401);
    }
  }

  const menu = async () => (await get('menu')) || DEFAULT_MENU;
  const rows = (r) => r.results.map((x) => JSON.parse(x.data));

  if (path === 'login') return role ? json({ role }) : json({ error: 'bad-pin' }, 401);
  if (path === 'menu' && method === 'GET') {
    const r = await db.prepare("SELECT k, v FROM pc_kv WHERE k LIKE 'photo:%'").all();
    return json({ menu: await menu(), photos: Object.fromEntries(r.results.map((x) => [x.k.slice(6), JSON.parse(x.v)])) });
  }
  if (path === 'orders' && method === 'GET') {
    if (role) return json(rows(await db.prepare('SELECT data FROM pc_orders ORDER BY created DESC LIMIT 500').all()).reverse());
    const ids = (url.searchParams.get('ids') || '').split(',').filter(Boolean).slice(0, 10);
    if (!ids.length) return json([]);
    return json(rows(await db.prepare(`SELECT data FROM pc_orders WHERE id IN (${ids.map(() => '?')}) ORDER BY created`).bind(...ids).all()));
  }
  if (path === 'orders' && method === 'POST') {
    const table = clean(body.table, 24);
    if (!table) return json({ error: 'table' }, 400);
    const byId = new Map((await menu()).items.map((i) => [i.id, i]));
    const wanted = new Map();
    for (const l of (Array.isArray(body.lines) ? body.lines : []).slice(0, 40)) {
      const it = byId.get(l?.id), qty = Math.floor(Number(l?.qty));
      if (it && it.available !== false && qty >= 1) wanted.set(it.id, Math.min(50, (wanted.get(it.id) || 0) + qty));
    }
    if (!wanted.size) return json({ error: 'empty' }, 400);
    const now = Date.now();
    const last = await db.prepare('SELECT MAX(created) AS t FROM pc_orders WHERE tbl=?').bind(table).first();
    if (last?.t && now - last.t < 5000) return json({ error: 'too-fast' }, 429);
    const count = await db.prepare('SELECT COUNT(*) AS n FROM pc_orders WHERE created>=?').bind(now - now % 86400000).first();
    const lines = [...wanted].map(([id, qty]) => ({ id, name: byId.get(id).name, price: byId.get(id).price, qty }));
    const order = { id: crypto.randomUUID(), number: count.n + 1, table, customer: clean(body.customer, 30), note: clean(body.note, 200),
      lines, total: lines.reduce((s, l) => s + l.price * l.qty, 0), status: 'new', createdAt: now, history: [{ status: 'new', at: now }] };
    await db.prepare('INSERT INTO pc_orders VALUES (?,?,?,?)').bind(order.id, table, now, JSON.stringify(order)).run();
    return json(order);
  }

  if (!role) return json({ error: 'auth' }, 401);
  if (path === 'status' && method === 'POST') {
    const row = await db.prepare('SELECT data FROM pc_orders WHERE id=?').bind(String(body.id)).first();
    const order = row && JSON.parse(row.data);
    if (!order || !NEXT[order.status].includes(body.status)) return json({ error: 'status' }, 409);
    order.status = body.status; order.history.push({ status: body.status, at: Date.now() });
    await db.prepare('UPDATE pc_orders SET data=? WHERE id=?').bind(JSON.stringify(order), order.id).run();
    return json(order);
  }

  if (role !== 'manager') return json({ error: 'forbidden' }, 403);
  if (path === 'orders' && method === 'DELETE') await db.prepare('DELETE FROM pc_orders').run();
  else if (path === 'menu' && method === 'DELETE') await db.prepare("DELETE FROM pc_kv WHERE k='menu' OR k LIKE 'photo:%'").run();
  else if (path === 'menu' && method === 'PUT') {
    const m = body.menu;
    if (!Array.isArray(m?.categories) || !m.items?.every((i) => typeof i.id === 'string' && typeof i.name === 'string' && Number.isFinite(i.price))) return json({ error: 'menu' }, 400);
    await put('menu', m);
  } else if (path === 'photo' && method === 'PUT') {
    const key = 'photo:' + clean(body.id, 80);
    if (!body.data) await db.prepare('DELETE FROM pc_kv WHERE k=?').bind(key).run();
    else if (/^data:image\/(jpeg|png|webp);base64,/.test(body.data) && body.data.length < 900000) await put(key, body.data);
    else return json({ error: 'photo' }, 400);
  } else return json({ error: 'unknown' }, 404);
  return json({ ok: true });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, url); } catch (e) { console.error(e); return json({ error: 'server' }, 500); }
  },
};
