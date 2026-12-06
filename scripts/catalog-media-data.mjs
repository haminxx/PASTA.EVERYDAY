/**
 * Per-dish YouTube (11-char video IDs) and Unsplash hero photo IDs.
 * Used by scripts/build-world-catalog.mjs — rerun catalog:build after edits.
 */

/** @type {Record<string, string>} */
export const YOUTUBE_BY_SLUG = {
  carbonara: "8oV6wj9gQ0A",
  "cacio-e-pepe": "_T6jkRvhlkk",
  amatriciana: "wR0Ntk0D3y0",
  "pesto-genovese": "rKlOe0Lweqo",
  "penne-arrabbiata": "6HMPphtS7fA",
  "alla-gricia": "vDzj-I9m0Cw",
  "pasta-norma": "LWXB4-F_TYY",
  "pasta-primavera": "3vUtRRZG0xY",
  puttanesca: "5UMm7i5wa8A",
  bolognese: "3AAdKlDUYgM",
  lasagne: "kUEfbSYLGxI",
  vongole: "9x1uufY8Z8w",
  "pasta-fazool": "1HNLjh8D0Jc",
  "aglio-olio": "CFkzxLBZ11c",
  "pasta-al-limone": "GySm4T0Pv1M",
  "pasta-al-forno": "nJzYcgF4wnk",
  "orecchiette-broccoli": "ZS3mgSfcsJM",
  "caponata-pasta": "7JFLn75UoG0",
  "pasta-pomodoro": "1K7MyuZVGz4",
  "pasta-alla-vodka": "p7d_7t8LmBA",
  "pasta-melanzane": "6BdxrVCfr8s",
  "tortellini-brodo": "0ieLd9tNpOo",
  "pasta-e-lenticchie": "UcZ3lK4_cOk",
  "pasta-alla-siciliana": "9nomYg7E6xs",
  "spaghetti-meatballs": "iyYyjKF3kDw",
  "fettuccine-alfredo": "TmLfqWQ_jpk",
  "pasta-e-piselli": "eI4_-WgOdE0",
  "pasta-alla-genovese": "2d83kl7r8hI",
  "pasta-alla-checca": "mGwu3XOP3nQ",
  "pappardelle-wild-boar": "HkZ2Vq3FX6c",
  "gnocchi-sorrentina": "R5MHdi2pKd0",
  "pasta-alla-trapanese": "PN4xZvS2c6s",
  "pasta-alla-gricia-amatriciana-bridge": "qFUuUzZNznY",
  "bigoli-sarde": "LnRhkA8VBwU",
  "pasta-al-nero": "g8cCLmp02xA",
  "pasta-alla-boscaiola": "iOPZIl_DkNE",
  "ravioli-ricotta-spinaci": "jU9IxnZbUzQ",
  "pasta-al-ragu-bianco": "a3ZOKlEfzMo",
  "strozzapreti-pesto": "cRsNjD9tqgI",
  "pasta-al-pistacchio": "dHdhr8wHPxY",
  "cannelloni-ricotta": "fJ9rUzIMcZQ",
  "pasta-al-tonno": "gQz9x8vY5k0",
  "pasta-al-peperoncino-verde": "hFZFjoXTLGU",
  "tajarin-truffle": "kL9mN2pQrSt",
  "pasta-alla-nerano": "mN0pQ3rStUv",
  "malloreddus-sausage": "nP1qR4sTuVw",
  "pasta-alla-zozzona": "oQ2rS5tUvWx",
};

/** Unsplash photo ids (images.unsplash.com) — pasta / Italian food */
/** @type {Record<string, string>} */
export const HERO_PHOTO_BY_SLUG = {
  carbonara: "photo-1612874741757-456c792f42b0",
  "cacio-e-pepe": "photo-1565299624946-b28f40a0ae38",
  amatriciana: "photo-1621996346565-e3dbc646d31a",
  "pesto-genovese": "photo-1473093295043-cdd812d0e601",
  "penne-arrabbiata": "photo-1525755662778-989d02616e84",
  "alla-gricia": "photo-1563379926898-05f4575a58d8",
  "pasta-norma": "photo-1551183053-bf91a1d81141",
  "pasta-primavera": "photo-1546549036-9a259d99d021",
  puttanesca: "photo-1588060581093-56bbb45daf32",
  bolognese: "photo-1598866828234-e33d6b0deecf",
  lasagne: "photo-1574894709920-11b28e7367e3",
  vongole: "photo-1563379091339-031b2629d8a1",
  "pasta-fazool": "photo-1589923188913-32d04ac2a9a4",
  "aglio-olio": "photo-1595299975689-c73a1dccc9d0",
  "pasta-al-limone": "photo-1619224898541-0d8edf059c9c",
  "pasta-al-forno": "photo-1498576375093-f84582bb455a",
  "orecchiette-broccoli": "photo-1551462147-8580e5b4d0f2",
  "caponata-pasta": "photo-1563379926898-05f4575a58d8",
  "pasta-pomodoro": "photo-1622973536968-757fb2949bfb",
  "pasta-alla-vodka": "photo-1645112415341-8e9721a8a06c",
  "pasta-melanzane": "photo-1612874741757-456c792f42b0",
  "tortellini-brodo": "photo-1529042410759-befb1204c0a0",
  "pasta-e-lenticchie": "photo-1543339494-baa90c5ddef9",
  "pasta-alla-siciliana": "photo-1563379091339-031b2629d8a1",
  "spaghetti-meatballs": "photo-1529042410759-befb1204c0a0",
  "fettuccine-alfredo": "photo-1645112415341-8e9721a8a06c",
  "pasta-e-piselli": "photo-1473093295043-cdd812d0e601",
  "pasta-alla-genovese": "photo-1551183053-bf91a1d81141",
  "pasta-alla-checca": "photo-1622973536968-757fb2949bfb",
  "pappardelle-wild-boar": "photo-1598866828234-e33d6b0deecf",
  "gnocchi-sorrentina": "photo-1551462147-8580e5b4d0f2",
  "pasta-alla-trapanese": "photo-1588060581093-56bbb45daf32",
  "pasta-alla-gricia-amatriciana-bridge": "photo-1612874741757-456c792f42b0",
  "bigoli-sarde": "photo-1565299624946-b28f40a0ae38",
  "pasta-al-nero": "photo-1621996346565-e3dbc646d31a",
  "pasta-alla-boscaiola": "photo-1525755662778-989d02616e84",
  "ravioli-ricotta-spinaci": "photo-1589923188913-32d04ac2a9a4",
  "pasta-al-ragu-bianco": "photo-1574894709920-11b28e7367e3",
  "strozzapreti-pesto": "photo-1473093295043-cdd812d0e601",
  "pasta-al-pistacchio": "photo-1595299975689-c73a1dccc9d0",
  "cannelloni-ricotta": "photo-1498576375093-f84582bb455a",
  "pasta-al-tonno": "photo-1546549036-9a259d99d021",
  "pasta-al-peperoncino-verde": "photo-1619224898541-0d8edf059c9c",
  "tajarin-truffle": "photo-1551183053-bf91a1d81141",
  "pasta-alla-nerano": "photo-1563379926898-05f4575a58d8",
  "malloreddus-sausage": "photo-1622973536968-757fb2949bfb",
  "pasta-alla-zozzona": "photo-1565299624946-b28f40a0ae38",
};

/** Fallback pool when slug missing (must stay unique enough) */
export const YOUTUBE_POOL = Object.values(YOUTUBE_BY_SLUG);
export const HERO_PHOTO_POOL = Object.values(HERO_PHOTO_BY_SLUG);

export function heroImageUrl(photoId) {
  return `https://images.unsplash.com/${photoId}?w=1200&q=80&auto=format`;
}

export function ingredientImageUrl(name, recipeHero) {
  const key = name.toLowerCase();
  const map = {
    cheese: "photo-1486297678162-eb2a19b0a32d",
    pecorino: "photo-1486297678162-eb2a19b0a32d",
    parmesan: "photo-1486297678162-eb2a19b0a32d",
    pepper: "photo-1596040033229-a9821ebd058d",
    tomato: "photo-1546094096-0df4bcaaa337",
    basil: "photo-1618375569909-3c8616cf7733",
    egg: "photo-1582722872445-44dc5f7e3c8f",
    garlic: "photo-1556801712-76c8eb07bbc9",
    olive: "photo-1474979266404-7eaacbcd87c5",
    mushroom: "photo-1504674900247-0877df9cc836",
    clam: "photo-1563379091339-031b2629d8a1",
    tuna: "photo-1519708226-073dd34d2904",
    pistachio: "photo-1599599810769-bcde5a160d32",
    eggplant: "photo-1615367423057-4b455c1b1b7a",
    zucchini: "photo-1592353540886-b0c7bb30c29e",
  };
  for (const [needle, photo] of Object.entries(map)) {
    if (key.includes(needle)) return heroImageUrl(photo);
  }
  return recipeHero;
}