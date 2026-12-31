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
