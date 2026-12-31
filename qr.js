(() => {
  'use strict';

  const tables = Array.isArray(CONFIG.tables) ? CONFIG.tables.map(String) : Array.from({ length: CONFIG.tables }, (_, i) => String(i + 1));
  const input = document.getElementById('baseUrl');
  // new URL('.') donne le dossier de la page, que l'adresse soit /qr.html ou /qr (Cloudflare Pages).
  const guess = /^https?:$/.test(location.protocol) ? new URL('.', location.href).href : '';
  input.value = localStorage.getItem('pc:baseUrl') || guess;
  const baseUrl = () => input.value.trim().replace(/\/+$/, '');
  const tableUrl = (t) => `${baseUrl()}/?table=${encodeURIComponent(t)}`;
  const label = (t) => (/^\d+$/.test(t) ? `Table ${t}` : t);

  // Dessine un QR code noir sur blanc avec une marge de 4 modules (lecture plus fiable).
  function drawQr(text, size) {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount(), margin = 4, total = count + margin * 2;
    const cell = Math.max(1, Math.floor(size / total)), px = cell * total;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#000';
    for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
    return canvas;
  }

  // Affiche prête à imprimer : nom du restaurant, QR code, numéro de table.
  function poster(t) {
    const W = 900, H = 1200, canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#b8923f'; ctx.lineWidth = 10; ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.lineWidth = 2; ctx.strokeRect(52, 52, W - 104, H - 104);
    ctx.textAlign = 'center'; ctx.fillStyle = '#0b3a2a';
    ctx.font = 'bold 70px Georgia, serif'; ctx.fillText(CONFIG.restaurantName, W / 2, 190);
    ctx.drawImage(drawQr(tableUrl(t), 1000), 100, 250, 700, 700);
    ctx.font = `bold ${label(t).length > 9 ? 80 : 120}px Georgia, serif`; ctx.fillText(label(t).toUpperCase(), W / 2, 1060);
    ctx.font = '44px Georgia, serif'; ctx.fillStyle = '#555'; ctx.fillText('Scannez pour commander', W / 2, 1130);
    return canvas;
  }

  const status = document.getElementById('status');
  const zoom = document.getElementById('zoom');
  const grid = document.getElementById('grid');

  function build() {
    localStorage.setItem('pc:baseUrl', input.value.trim());
    document.getElementById('tryLink').href = `index.html?table=${encodeURIComponent(tables[0])}`;
    grid.replaceChildren();
    const valid = /^https?:\/\/[^\s]+$/i.test(baseUrl());
    const local = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(baseUrl());
    const ready = valid && !local;
    // Sans adresse utilisable par un téléphone : on montre un aperçu, sans impression ni téléchargement.
    document.getElementById('printAll').disabled = !ready;
    document.body.classList.toggle('preview', !ready);
    status.textContent = ready
      ? `Les QR codes ouvrent ${baseUrl()}/?table=… Vérifiez que c’est bien l’adresse définitive avant d’imprimer.`
      : 'APERÇU : ces QR codes ne sont pas encore utilisables. Mettez l’application en ligne, puis saisissez son adresse (https://…) ci-dessous.';
    status.className = ready ? '' : 'warning';
    tables.forEach((t) => {
      const card = document.createElement('article');
      card.className = 'card';
      const url = (n) => (ready ? tableUrl(n) : `https://apercu.invalid/?table=${encodeURIComponent(n)}`);
      const canvas = drawQr(url(t), 800);
      canvas.title = 'Agrandir';
      canvas.addEventListener('click', () => {
        const big = drawQr(url(t), 1000), target = document.getElementById('zoomCanvas');
        target.width = big.width; target.height = big.height;
        target.getContext('2d').drawImage(big, 0, 0);
        document.getElementById('zoomLabel').textContent = label(t);
        zoom.hidden = false;
      });
      card.innerHTML = '<p class="name"></p><p class="label"></p><p class="caption">Scannez pour commander</p><p class="download"><a>Télécharger l’affiche (PNG)</a></p>';
      card.querySelector('.name').textContent = CONFIG.restaurantName;
      card.querySelector('.label').textContent = label(t);
      card.querySelector('.name').after(canvas);
      const link = card.querySelector('.download a');
      if (ready) {
        link.href = poster(t).toDataURL('image/png');
        link.download = `qr-${String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      } else link.parentElement.remove();
      grid.appendChild(card);
    });
  }
  input.addEventListener('change', build);
  build();
  document.getElementById('printAll').addEventListener('click', () => window.print());
  document.getElementById('zoomClose').addEventListener('click', () => { zoom.hidden = true; });
})();
