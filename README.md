# Commande à table : Popiko Chicken (démonstration)

Trois écrans qui communiquent en direct :

| Écran | Adresse | Pour qui |
| --- | --- | --- |
| Client | `index.html?table=5` | le client, via le QR code de sa table |
| Cuisine | `cuisine/index.html` | les cuisiniers (téléphone, tablette ou ordinateur) |
| Gérant | `gerant/index.html` | le gérant, sur l'ordinateur du bureau |

Codes d'accès de démonstration (modifiables dans `js/config.js`) : gérant `1234`, cuisine `0000`.

## Lancer la démonstration

1. Ouvrir le dossier dans VS Code et lancer l'extension Live Server sur `index.html`.
   Éviter le double-clic sur les fichiers : certains navigateurs (Firefox en particulier) n'y partagent pas les
   données entre les pages. Avec Live Server, ou une fois en ligne, tout fonctionne.
2. Ouvrir dans trois onglets du même navigateur : le client (`index.html?table=7`), la cuisine et le gérant.
3. Passer une commande côté client : elle apparaît tout de suite en cuisine (avec un bip si le son est activé) et sur
   le tableau de bord. Quand la cuisine change le statut, le client voit sa commande avancer.

Au premier lancement, le tableau de bord contient quelques commandes d'exemple pour ne pas être vide.

## Sécurité et vérifications

Contrôles intégrés : tout texte saisi (prénom, précisions, noms de plats) est affiché comme du texte, jamais comme du
code ; les prix et les noms des plats sont relus dans la carte au moment de la commande ; quantités plafonnées,
plats indisponibles refusés, commande en double refusée ; seules les tables déclarées dans `js/config.js` sont
acceptées depuis un QR code ; transitions de statut contrôlées (pas de retour en arrière, pas d'annulation d'une
commande terminée) ; photos limitées aux images, recadrées et allégées ; export CSV protégé contre les formules ;
blocage 30 secondes après 5 mauvais codes ; en-têtes de sécurité et politique de contenu stricte dans `_headers`
(actifs sur Cloudflare Pages).

Testé de bout en bout (68 contrôles automatiques : commande, cuisine, gérant, QR codes, données corrompues, tentatives
d'injection, trois tailles d'écran) sur le moteur Chrome / Edge / Android. Firefox et Safari n'ont pas pu être testés.

Ce que cette version ne peut pas garantir : les codes d'accès et les données sont dans le navigateur. Quelqu'un qui
ouvre les outils du navigateur sur SON propre appareil peut voir ou modifier ses propres données. Pour un vrai
restaurant, il faudra une authentification et des règles d'accès côté serveur (Supabase), et les mêmes contrôles de
commande refaits côté serveur avec une limitation du nombre de commandes par table.

## Limite importante de cette version

Les données sont enregistrées dans le navigateur (localStorage) et partagées entre onglets du même navigateur sur le
même appareil. Les trois écrans communiquent donc entre eux sur un seul ordinateur, mais pas encore entre un
téléphone client, une tablette de cuisine et un ordinateur de bureau. Pour cela il faut remplacer `js/store.js` par une
version qui parle à une base de données en ligne (Supabase par exemple). Les trois écrans n'utilisent que les fonctions
publiques de `Store`, donc rien d'autre ne change.

Le code d'accès est vérifié dans le navigateur : ce n'est pas une vraie sécurité, seulement un verrou pour la démo.

## Changer les images

**Par le dossier (le plus simple) :** déposer les photos dans `images/plats`, nommées comme le plat
(`demi-poulet-frit.jpg`). La liste exacte des noms est dans `images/plats/NOMS-DES-PHOTOS.txt`. Recharger la page.
Si le site est en ligne, il faut le redéployer après l'ajout.

**Par l'espace gérant :** (une photo ajoutée ici passe avant celle du dossier)

Dans l'espace gérant, onglet « Carte et photos » : bouton Modifier sur un plat, puis « Choisir une photo ».
La photo est recadrée en carré et remplace l'illustration immédiatement. « Retirer la photo » remet l'illustration.
Un plat sans illustration ni photo s'affiche sans bloc vide.

Ces photos sont stockées dans le navigateur de l'ordinateur où elles sont ajoutées.

## Modifier la carte

Toujours dans « Carte et photos » : ajouter un plat, changer un prix, une description, la catégorie, ou le mettre en
rupture (il disparaît de l'écran client). « Restaurer la carte d'origine » annule toutes les modifications.
La carte d'origine est dans `js/default-menu.js`. Les prix y sont lus sur le menu papier et sont à vérifier.

## Tables et QR codes

Le nombre de tables se règle dans `js/config.js` (`tables: 12`, ou une liste comme `['1', '2', 'Terrasse 1']`).
`qr.html` génère un QR code par table, imprimable ou téléchargeable. L'adresse publique est à saisir en haut de la page
avant d'imprimer : elle est mémorisée. Tant qu'il n'y a pas d'adresse utilisable, les QR codes sont affichés
en aperçu et l'impression est bloquée.

## Structure

```
index.html            écran client
cuisine/index.html    écran cuisine
gerant/index.html     espace gérant
qr.html               QR codes des tables
css/                  styles (base, client, staff, manager, qr)
js/photos.js          photos du dossier images/plats
js/store.js           stockage des commandes et de la carte (à remplacer pour une vraie mise en service)
js/default-menu.js    carte d'origine
js/config.js          réglages
js/client.js, kitchen.js, manager.js, qr.js, gate.js, illustrations.js
js/vendor/            bibliothèque qrcode-generator (licence MIT)
images/logo.jpg       logo
```

## Base de données Cloudflare D1 (remplace le mode démonstration décrit plus haut)

Dans le projet Pages : Settings > Bindings > Add > D1 database, nom de variable `DB`, choisir votre base.
Settings > Variables and Secrets : `MANAGER_PIN` et `KITCHEN_PIN` (secrets, 6 chiffres ou plus).
Puis redéployer le dossier. Les tables `pc_kv` et `pc_orders` se créent toutes seules.
La carte modifiée dans l'espace gérant est dans la base ; `js/default-menu.js` ne sert qu'au départ
(il est recopié en tête de `_worker.js`).
