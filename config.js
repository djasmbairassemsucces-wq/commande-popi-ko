// Réglages du restaurant. C'est le seul fichier à adapter pour un nouveau client.
const CONFIG = {
  restaurantName: 'Popiko Chicken',

  // Nombre de tables, ou liste de noms : tables: ['1', '2', 'Terrasse 1', 'VIP']
  tables: 12,

  currency: 'F',

  // Les codes d'accès se règlent dans Cloudflare : variables MANAGER_PIN et KITCHEN_PIN.

  // Une commande « nouvelle » depuis plus de ce nombre de minutes passe en alerte rouge.
  lateAfterMinutes: 10,
};
