/* Accès aux espaces réservés : le code est vérifié par le serveur. */
function requirePin(role, _unused, onOpen) {
  const gate = document.getElementById('gate'), form = document.getElementById('gateForm');
  const input = document.getElementById('gatePin'), error = document.getElementById('gateError');
  const MESSAGES = { 'bad-pin': 'Code incorrect.', locked: 'Trop d’essais. Attendez 30 s.', 'no-db': 'Base de données non reliée (liaison DB).' };
  let open = false;
  const enter = async (code) => {
    const problem = await Store.login(role, code);
    if (problem) { error.textContent = MESSAGES[problem] || 'Serveur injoignable.'; gate.hidden = false; input.value = ''; input.focus(); return; }
    if (!open) { open = true; gate.hidden = true; onOpen(); }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); enter(input.value.trim()); });
  const saved = sessionStorage.getItem('pc:pin');
  if (saved) enter(saved); else { gate.hidden = false; input.focus(); }
}
