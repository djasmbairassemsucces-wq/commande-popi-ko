(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const tableLabel = (t) => (/^\d+$/.test(t) ? `Table ${t}` : t);
  let view = 'active';
  let soundOn = false;
  let audio = null;
  const seen = new Set();
  let firstRender = true;

  // Bip généré par le navigateur (pas de fichier audio à charger)
  function beep() {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      [880, 1175, 880].forEach((f, i) => {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = 'sine'; osc.frequency.value = f;
        gain.gain.setValueAtTime(0.0001, t + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.35, t + i * 0.22 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.2);
        osc.connect(gain).connect(audio.destination);
        osc.start(t + i * 0.22); osc.stop(t + i * 0.22 + 0.22);
      });
    } catch { /* son indisponible */ }
  }

  const minutes = (since) => Math.max(0, Math.floor((Date.now() - since) / 60000));
  const label = (m) => (m < 1 ? 'À l’instant' : m === 1 ? 'Il y a 1 min' : `Il y a ${m} min`);

  function ticket(order) {
    const el = document.createElement('article');
    const late = order.status === 'new' && minutes(order.createdAt) >= CONFIG.lateAfterMinutes;
    el.className = `ticket ${order.status}${late ? ' late' : ''}`;
    el.dataset.id = order.id;
    if (!firstRender && !seen.has(order.id)) el.classList.add('fresh');
    el.innerHTML = '<div class="ticket-head"><span class="table"></span><span class="no"></span></div><p class="timer"></p><ul></ul>';
    el.querySelector('.table').textContent = tableLabel(order.table);
    el.querySelector('.no').textContent = `n° ${order.number}`;
    const timer = el.querySelector('.timer');
    timer.dataset.since = order.createdAt;
    timer.textContent = label(minutes(order.createdAt));
    const list = el.querySelector('ul');
    order.lines.forEach((l) => {
      const li = document.createElement('li');
      li.innerHTML = '<b></b><span></span>';
      li.firstChild.textContent = `${l.qty}×`;
      li.lastChild.textContent = l.name;
      list.appendChild(li);
    });
    if (order.note || order.customer) {
      const memo = document.createElement('p');
      memo.className = 'memo';
      memo.textContent = [order.customer && `Client : ${order.customer}`, order.note].filter(Boolean).join(' · ');
      el.appendChild(memo);
    }
    const actions = document.createElement('div');
    actions.className = 'actions';
    const next = { new: ['preparing', 'Commencer'], preparing: ['ready', 'Prête'], ready: ['served', 'Servie'] }[order.status];
    if (next) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.textContent = next[1];
      b.addEventListener('click', () => Store.setStatus(order.id, next[0]));
      actions.appendChild(b);
    }
    el.appendChild(actions);
    return el;
  }

  function render() {
    const all = Store.getOrders();
    const active = all.filter((o) => ['new', 'preparing', 'ready'].includes(o.status));
    const done = all.filter((o) => ['served', 'cancelled'].includes(o.status)).sort((a, b) => b.createdAt - a.createdAt);
    const nNew = active.filter((o) => o.status === 'new').length;
    const nPrep = active.filter((o) => o.status === 'preparing').length;
    $('countNew').textContent = `${nNew} nouvelle${nNew > 1 ? 's' : ''}`;
    $('countNew').classList.toggle('alert', nNew > 0);
    $('countPrep').textContent = `${nPrep} en préparation`;

    const list = view === 'active' ? active.sort((a, b) => a.createdAt - b.createdAt) : done;
    const incoming = active.filter((o) => !seen.has(o.id) && o.status === 'new');
    const board = $('board');
    board.replaceChildren();
    if (!list.length) {
      board.innerHTML = '<p class="empty-state"></p>';
      board.firstChild.textContent = view === 'active' ? 'Aucune commande en cours. Les nouvelles commandes apparaîtront ici.' : 'Aucune commande terminée.';
    } else {
      list.forEach((o) => board.appendChild(ticket(o)));
    }
    if (!firstRender && incoming.length) beep();
    all.forEach((o) => seen.add(o.id));
    firstRender = false;
  }

  // Met à jour les minutes sans tout redessiner
  setInterval(() => {
    document.querySelectorAll('.ticket .timer').forEach((t) => { t.textContent = label(minutes(Number(t.dataset.since))); });
    const late = Store.getOrders().filter((o) => o.status === 'new' && minutes(o.createdAt) >= CONFIG.lateAfterMinutes);
    document.querySelectorAll('.ticket.new').forEach((el) => { if (late.some((o) => o.id === el.dataset.id)) el.classList.add('late'); });
  }, 30000);

  document.querySelectorAll('.tabs-k button').forEach((b) => b.addEventListener('click', () => {
    view = b.dataset.view;
    document.querySelectorAll('.tabs-k button').forEach((x) => x.classList.toggle('on', x === b));
    render();
  }));
  $('soundToggle').addEventListener('click', () => {
    soundOn = !soundOn;
    $('soundToggle').textContent = soundOn ? 'Son activé' : 'Activer le son';
    if (soundOn) { beep(); }
  });
  let unlocked = false;
  Store.onChange((what) => { if (what === 'orders' && unlocked) render(); });

  requirePin('kitchen', CONFIG.kitchenPin, () => { unlocked = true; render(); });
})();
