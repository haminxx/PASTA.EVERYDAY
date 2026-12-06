/**
 * Build data/catalog.json + worker/src/seed-catalog.json (45 world pasta dishes).
 * Usage: node scripts/build-world-catalog.mjs
 */
import fs from "node:fs";
import path from "node:path";

const HERO =
  "https://images.unsplash.com/photo-1621996346565-e3dbc646d31a?w=1200&q=80";
const HERO_ALT = [
  "https://images.unsplash.com/photo-1612874741757-456c792f42b0?w=1200&q=80",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80",
  "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=80",
  "https://images.unsplash.com/photo-1525755662778-989d02616e84?w=1200&q=80",
  "https://images.unsplash.com/photo-1563379926898-05f4575a58d8?w=1200&q=80",
];

/** @type {Array<{slug:string,name:string,nameKo?:string,region:string,history:string,social:string,pasta:string,sauce:string[]}>} */
const DISHES = [
  { slug: "carbonara", name: "Spaghetti alla Carbonara", nameKo: "카르보나라", region: "Lazio, Italy", history: "Roman classic of guanciale, pecorino, and eggs—traditionally without cream.", social: "Roman weeknight comfort; guanciale vs pancetta is eternal debate.", pasta: "Spaghetti", sauce: ["Guanciale", "Pecorino Romano", "Eggs", "Black pepper"] },
  { slug: "cacio-e-pepe", name: "Cacio e Pepe", nameKo: "카초 에 페페", region: "Rome, Italy", history: "Shepherd's pasta emulsified with pecorino and pepper.", social: "Technique test—creaminess without cream.", pasta: "Tonnarelli", sauce: ["Pecorino Romano", "Black pepper"] },
  { slug: "amatriciana", name: "Bucatini all'Amatriciana", nameKo: "아마트리치아나", region: "Amatrice, Lazio", history: "Tomato joined guanciale and pecorino in the 18th century.", social: "Strict Amatriciana skips onion and garlic.", pasta: "Bucatini", sauce: ["Guanciale", "Tomato", "Pecorino", "Chili"] },
  { slug: "pesto-genovese", name: "Trofie al Pesto", nameKo: "페스토", region: "Liguria, Italy", history: "Basil pesto with pine nuts and Parmigiano.", social: "Coastal summer staple; potatoes and beans often join.", pasta: "Trofie", sauce: ["Basil", "Pine nuts", "Parmesan", "Olive oil"] },
  { slug: "penne-arrabbiata", name: "Penne all'Arrabbiata", nameKo: "아라비아타", region: "Rome, Italy", history: "Quick angry chili-garlic tomato sauce.", social: "Student kitchens and late-night Rome.", pasta: "Penne", sauce: ["Tomato", "Garlic", "Chili", "Parsley"] },
  { slug: "alla-gricia", name: "Spaghetti alla Gricia", nameKo: "그리차", region: "Lazio, Italy", history: "Carbonara's ancestor—guanciale and pecorino only.", social: "Pre-tomato Roman purity on the plate.", pasta: "Spaghetti", sauce: ["Guanciale", "Pecorino", "Black pepper"] },
  { slug: "pasta-norma", name: "Pasta alla Norma", nameKo: "노르마", region: "Catania, Sicily", history: "Fried eggplant, ricotta salata, and tomato from Catania.", social: "Named for Bellini's opera; Sicilian pride.", pasta: "Rigatoni", sauce: ["Eggplant", "Tomato", "Ricotta salata", "Basil"] },
  { slug: "pasta-primavera", name: "Pasta Primavera", nameKo: "프리마베라", region: "New York / Italy-inspired", history: "Spring vegetables in light cream or olive sauce.", social: "1970s NY invention; vegetable celebration.", pasta: "Penne", sauce: ["Zucchini", "Peas", "Cream", "Parmesan"] },
  { slug: "puttanesca", name: "Spaghetti alla Puttanesca", nameKo: "푸타네스카", region: "Campania, Italy", history: "Olives, capers, anchovies in bold tomato.", social: "Neapolitan pantry rescue—big aroma, fast cook.", pasta: "Spaghetti", sauce: ["Tomato", "Olives", "Capers", "Anchovy"] },
  { slug: "bolognese", name: "Tagliatelle al Ragù", nameKo: "볼로네제", region: "Emilia-Romagna, Italy", history: "Slow meat ragù with soffritto—not spaghetti in Bologna.", social: "Sunday simmer; nonna's patience in a pot.", pasta: "Tagliatelle", sauce: ["Beef", "Pork", "Tomato", "Soffritto"] },
  { slug: "lasagne", name: "Lasagne alla Bolognese", nameKo: "라자냐", region: "Emilia-Romagna, Italy", history: "Layered sheets with ragù and béchamel.", social: "Family gatherings; every household has layers.", pasta: "Lasagne sheets", sauce: ["Ragù", "Béchamel", "Parmesan"] },
  { slug: "vongole", name: "Spaghetti alle Vongole", nameKo: "봉골레", region: "Campania, Italy", history: "Clams in white wine or tomato—Naples seaside.", social: "August beach lunch; bianco vs rosso split tables.", pasta: "Spaghetti", sauce: ["Clams", "Garlic", "White wine", "Parsley"] },
  { slug: "pasta-fazool", name: "Pasta e Fagioli", nameKo: "파스타 에 파조리", region: "Naples, Italy", history: "Cannellini and short pasta in brothy tomato.", social: "Cucina povera that feeds a crowd.", pasta: "Ditalini", sauce: ["Cannellini", "Tomato", "Rosemary"] },
  { slug: "aglio-olio", name: "Spaghetti Aglio e Olio", nameKo: "알리오 올리오", region: "Naples, Italy", history: "Garlic, olive oil, chili—midnight minimalism.", social: "When the fridge is empty but love remains.", pasta: "Spaghetti", sauce: ["Garlic", "Olive oil", "Chili flake"] },
  { slug: "pasta-al-limone", name: "Linguine al Limone", nameKo: "리몬 파스타", region: "Amalfi Coast, Italy", history: "Lemon zest and juice with butter and pasta water.", social: "Coastal bright lunch after swimming.", pasta: "Linguine", sauce: ["Lemon", "Butter", "Parmesan", "Basil"] },
  { slug: "pasta-al-forno", name: "Pasta al Forno", nameKo: "포르노 파스타", region: "Southern Italy", history: "Baked ziti-style with cheese crust.", social: "Sunday bake; leftovers fought over.", pasta: "Ziti", sauce: ["Ricotta", "Mozzarella", "Tomato sauce"] },
  { slug: "orecchiette-broccoli", name: "Orecchiette con Cime di Rapa", nameKo: "오레키에테", region: "Puglia, Italy", history: "Ear pasta with turnip tops, anchovy, chili.", social: "Barese Sunday tradition.", pasta: "Orecchiette", sauce: ["Broccoli rabe", "Anchovy", "Garlic"] },
  { slug: "caponata-pasta", name: "Pasta con Caponata", nameKo: "카포나타", region: "Sicily, Italy", history: "Sweet-sour eggplant caponata tossed with pasta.", social: "Antipasto becomes main on hot days.", pasta: "Cavatelli", sauce: ["Eggplant", "Celery", "Tomato", "Capers"] },
  { slug: "pasta-pomodoro", name: "Spaghetti al Pomodoro", nameKo: "포모도로", region: "Campania, Italy", history: "Ripe tomatoes, basil, olive oil—childhood benchmark.", social: "The dish you judge every trattoria by.", pasta: "Spaghetti", sauce: ["San Marzano tomato", "Basil", "Olive oil"] },
  { slug: "pasta-alla-vodka", name: "Penne alla Vodka", nameKo: "보드카 파스타", region: "Rome / USA", history: "Tomato cream with vodka lift.", social: "1980s restaurant classic; still beloved.", pasta: "Penne", sauce: ["Tomato", "Cream", "Vodka", "Parmesan"] },
  { slug: "pasta-melanzane", name: "Pasta alla Melanzane", nameKo: "가지 파스타", region: "Sicily, Italy", history: "Fried eggplant ribbons in tomato sauce.", social: "Summer Sicilian table staple.", pasta: "Rigatoni", sauce: ["Eggplant", "Tomato", "Ricotta salata"] },
  { slug: "tortellini-brodo", name: "Tortellini in Brodo", nameKo: "토르텔리니", region: "Emilia-Romagna, Italy", history: "Meat-filled tortellini in capon broth.", social: "Christmas Eve ritual in Bologna.", pasta: "Tortellini", sauce: ["Capon broth", "Parmesan"] },
  { slug: "pasta-e-lenticchie", name: "Pasta e Lenticchie", nameKo: "렌틸 파스타", region: "Naples, Italy", history: "Lentils and pasta for New Year's luck.", social: "Coins in the pot—prosperity symbolism.", pasta: "Ditalini", sauce: ["Lentils", "Tomato", "Rosemary"] },
  { slug: "pasta-alla-siciliana", name: "Pasta alla Siciliana", nameKo: "시칠리아나", region: "Palermo, Sicily", history: "Eggplant, pine nuts, raisins in tomato.", social: "Arab-Norman flavors on one plate.", pasta: "Penne", sauce: ["Eggplant", "Raisins", "Pine nuts", "Tomato"] },
  { slug: "spaghetti-meatballs", name: "Spaghetti and Meatballs", nameKo: "미트볼", region: "Italian-American", history: "Large meatballs with tomato gravy.", social: "Sunday family tables in Brooklyn.", pasta: "Spaghetti", sauce: ["Beef-pork meatballs", "Tomato sauce", "Parmesan"] },
  { slug: "fettuccine-alfredo", name: "Fettuccine Alfredo", nameKo: "알프레도", region: "Rome, Italy", history: "Butter and Parmigiano emulsion—Alfredo's original.", social: "Roman simplicity; American creamier cousin.", pasta: "Fettuccine", sauce: ["Butter", "Parmesan", "Pasta water"] },
  { slug: "pasta-e-piselli", name: "Pasta e Piselli", nameKo: "완두콩 파스타", region: "Naples, Italy", history: "Peas in onion-butter base with pasta.", social: "Spring pea sweetness in minutes.", pasta: "Ditalini", sauce: ["Peas", "Onion", "Butter", "Parmesan"] },
  { slug: "pasta-alla-genovese", name: "Pasta alla Genovese", nameKo: "제노바제 소스", region: "Naples, Italy", history: "Onion-beef stew—not pesto—over pasta.", social: "Hours of onion caramel; Neapolitan feast.", pasta: "Ziti", sauce: ["Onion", "Beef", "White wine"] },
  { slug: "pasta-alla-checca", name: "Pasta alla Checca", nameKo: "체카", region: "Rome, Italy", history: "Raw tomato basil sauce—no heat on sauce.", social: "August no-cook dinner.", pasta: "Spaghetti", sauce: ["Fresh tomato", "Basil", "Mozzarella", "Olive oil"] },
  { slug: "pappardelle-wild-boar", name: "Pappardelle al Cinghiale", nameKo: "멧돼지 파파르델le", region: "Tuscany, Italy", history: "Wide ribbons with wild boar ragù.", social: "Hunting season festivals in Chianti.", pasta: "Pappardelle", sauce: ["Wild boar", "Red wine", "Tomato"] },
  { slug: "gnocchi-sorrentina", name: "Gnocchi alla Sorrentina", nameKo: "뇨끼 소렌티나", region: "Campania, Italy", history: "Potato gnocchi baked with tomato and mozzarella.", social: "Comfort bake from Sorrento coast.", pasta: "Gnocchi", sauce: ["Tomato", "Mozzarella", "Basil"] },
  { slug: "pasta-alla-trapanese", name: "Pasta alla Trapanese", nameKo: "트라파니", region: "Sicily, Italy", history: "Tomato-almond pesto with busiate.", social: "Sicilian answer to Genoese pesto.", pasta: "Busiate", sauce: ["Tomato", "Almond", "Basil", "Garlic"] },
  { slug: "pasta-alla-gricia-amatriciana-bridge", name: "Bucatini Gricia-Amatriciana", nameKo: "그리차아마", region: "Lazio, Italy", history: "Gricia base with light tomato kiss.", social: "Home cook's bridge between white and red.", pasta: "Bucatini", sauce: ["Guanciale", "Pecorino", "Light tomato"] },
  { slug: "bigoli-sarde", name: "Bigoli in Salsa", nameKo: "빅골리 사르데", region: "Venice, Italy", history: "Whole-wheat bigoli with onion-sardine sauce.", social: "Venetian Lent tradition.", pasta: "Bigoli", sauce: ["Sardines", "Onion", "White wine"] },
  { slug: "pasta-al-nero", name: "Spaghetti al Nero di Seppia", nameKo: "오징어 먹물", region: "Sicily, Italy", history: "Squid ink stains pasta jet black.", social: "Coastal drama on the plate.", pasta: "Spaghetti", sauce: ["Squid", "Squid ink", "Garlic", "White wine"] },
  { slug: "pasta-alla-boscaiola", name: "Pasta alla Boscaiola", nameKo: "보스카이올라", region: "Tuscany, Italy", history: "Forest mushroom cream with sausage.", social: "Autumn woods on a plate.", pasta: "Pappardelle", sauce: ["Mushrooms", "Sausage", "Cream", "Parsley"] },
  { slug: "ravioli-ricotta-spinaci", name: "Ravioli Ricotta e Spinaci", nameKo: "라비올리", region: "Emilia-Romagna, Italy", history: "Stuffed squares with butter-sage or tomato.", social: "Hand-rolled Sunday labor of love.", pasta: "Ravioli", sauce: ["Ricotta", "Spinach", "Butter", "Sage"] },
  { slug: "pasta-al-ragu-bianco", name: "Pasta al Ragù Bianco", nameKo: "화이트 라구", region: "Emilia-Romagna, Italy", history: "Meat sauce without tomato—wine and milk.", social: "Winter Bologna alternate to red.", pasta: "Tagliatelle", sauce: ["Beef", "Pork", "White wine", "Nutmeg"] },
  { slug: "strozzapreti-pesto", name: "Strozzapreti al Pesto", nameKo: "스트로짜프레티", region: "Emilia-Romagna, Italy", history: "Twisted 'priest choker' pasta with pesto.", social: "Hand-rolled shapes at market stalls.", pasta: "Strozzapreti", sauce: ["Basil pesto", "Parmesan", "Pine nuts"] },
  { slug: "pasta-al-pistacchio", name: "Pasta al Pistacchio", nameKo: "피스타치오", region: "Sicily, Italy", history: "Bronte pistachio cream sauce.", social: "Green gold of eastern Sicily.", pasta: "Paccheri", sauce: ["Pistachio", "Cream", "Parmesan"] },
  { slug: "cannelloni-ricotta", name: "Cannelloni Ricotta e Spinaci", nameKo: "카넬로니", region: "Campania, Italy", history: "Rolled tubes stuffed and baked.", social: "Feast-day baked pasta.", pasta: "Cannelloni", sauce: ["Ricotta", "Spinach", "Tomato", "Mozzarella"] },
  { slug: "pasta-al-tonno", name: "Pasta al Tonno", nameKo: "참치 파스타", region: "Southern Italy", history: "Pantry tuna tomato weeknight sauce.", social: "Student and fisherman's quick win.", pasta: "Penne", sauce: ["Tuna", "Tomato", "Capers", "Oregano"] },
  { slug: "pasta-al-peperoncino-verde", name: "Linguine ai Peperoncini Verdi", nameKo: "그린 페퍼론치노", region: "Calabria, Italy", history: "Green chili and garlic emulsion.", social: "Calabrian heat without red tomato.", pasta: "Linguine", sauce: ["Green chili", "Garlic", "Olive oil"] },
  { slug: "tajarin-truffle", name: "Tajarin al Tartufo", nameKo: "타자린 트러플", region: "Piedmont, Italy", history: "Egg-rich tajarin with Alba truffle.", social: "Harvest season luxury in Alba.", pasta: "Tajarin", sauce: ["White truffle", "Butter", "Parmesan"] },
  { slug: "pasta-alla-nerano", name: "Spaghetti alla Nerano", nameKo: "네라노", region: "Campania, Italy", history: "Fried zucchini with provolone melt.", social: "Amalfi coast zucchini obsession.", pasta: "Spaghetti", sauce: ["Zucchini", "Provolone", "Basil"] },
  { slug: "malloreddus-sausage", name: "Malloreddus alla Campidanese", nameKo: "말로레두스", region: "Sardinia, Italy", history: "Saffron gnocchetti with sausage ragù.", social: "Sardinian gnochi at festivals.", pasta: "Malloreddus", sauce: ["Sausage", "Tomato", "Saffron", "Pecorino"] },
  { slug: "pasta-alla-zozzona", name: "Pasta alla Zozzona", nameKo: "조조나", region: "Rome, Italy", history: "Carbonara meets amatriciana meets gricia.", social: "Modern Roman mashup—decadent and viral.", pasta: "Tonnarelli", sauce: ["Guanciale", "Egg", "Tomato", "Pecorino"] },
];

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function buildRecipe(d, i) {
  const id = `pasta_${d.slug.replace(/-/g, "_")}`;
  const heroImage = HERO_ALT[i % HERO_ALT.length] ?? HERO;
  const ingredients = [
    { id: "i1", name: d.pasta, amount: "400g" },
    ...d.sauce.slice(0, 4).map((name, j) => ({
      id: `i${j + 2}`,
      name,
      amount: j === 0 ? "to taste" : "as needed",
    })),
  ];
  const steps = [
    { order: 1, title: "Prep sauce base", body: `Prepare ${d.sauce.slice(0, 2).join(" and ")} for ${d.name}.`, imageUrl: heroImage },
    { order: 2, title: "Cook pasta", body: `Boil ${d.pasta} in well-salted water until al dente; reserve pasta water.`, imageUrl: heroImage },
    { order: 3, title: "Finish and serve", body: `Toss pasta with sauce, adding pasta water to emulsify. Serve immediately.`, imageUrl: heroImage },
  ];
  return {
    id,
    slug: d.slug,
    name: d.name,
    nameKo: d.nameKo,
    region: d.region,
    history: d.history,
    socialContext: d.social,
    heroImage,
    youtubeVideoId: "8oV6wj9gQ0A",
    ingredients,
    steps,
  };
}

const recipes = DISHES.map((d, i) => buildRecipe(d, i));
const catalog = { recipes, version: 2 };

const root = path.resolve(".");
fs.writeFileSync(path.join(root, "data/catalog.json"), JSON.stringify(catalog, null, 2));
fs.writeFileSync(
  path.join(root, "worker/src/seed-catalog.json"),
  JSON.stringify(catalog, null, 2)
);

console.log(`Wrote ${recipes.length} recipes to data/catalog.json and worker/src/seed-catalog.json`);